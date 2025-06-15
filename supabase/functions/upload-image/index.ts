
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

Deno.serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_ANON_KEY') ?? '',
      {
        global: {
          headers: { Authorization: req.headers.get('Authorization')! },
        },
      }
    )

    // Get the current user
    const { data: { user }, error: userError } = await supabaseClient.auth.getUser()
    if (userError || !user) {
      console.error('Authentication error:', userError)
      return new Response(
        JSON.stringify({ error: 'Unauthorized' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    // Parse form data
    const formData = await req.formData()
    const file = formData.get('file') as File
    const listingId = formData.get('listingId') as string
    const isPrimary = formData.get('isPrimary') === 'true'
    const altText = formData.get('altText') as string

    if (!file || !listingId) {
      return new Response(
        JSON.stringify({ error: 'File and listing ID are required' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    // Validate file type and size
    const allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp']
    if (!allowedTypes.includes(file.type)) {
      return new Response(
        JSON.stringify({ error: 'Invalid file type. Please upload JPEG, PNG, GIF, or WebP images.' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    const maxSize = 10 * 1024 * 1024 // 10MB
    if (file.size > maxSize) {
      return new Response(
        JSON.stringify({ error: 'File too large. Maximum size is 10MB.' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    // Verify user owns the listing
    const { data: listing, error: listingError } = await supabaseClient
      .from('listings')
      .select('id, owner_id')
      .eq('id', listingId)
      .eq('owner_id', user.id)
      .single()

    if (listingError || !listing) {
      console.error('Listing verification error:', listingError)
      return new Response(
        JSON.stringify({ error: 'Listing not found or access denied' }),
        { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    // Generate unique filename
    const timestamp = Date.now()
    const random = Math.random().toString(36).substring(2, 15)
    const extension = file.name.split('.').pop()
    const filename = `listing-${listingId}/${timestamp}-${random}.${extension}`

    // Upload to Cloudflare R2
    const accountId = Deno.env.get('CLOUDFLARE_ACCOUNT_ID')
    const accessKeyId = Deno.env.get('CLOUDFLARE_R2_ACCESS_KEY_ID')
    const secretAccessKey = Deno.env.get('CLOUDFLARE_R2_SECRET_ACCESS_KEY')
    const bucketName = Deno.env.get('CLOUDFLARE_R2_BUCKET_NAME')

    if (!accountId || !accessKeyId || !secretAccessKey || !bucketName) {
      console.error('Missing Cloudflare R2 configuration')
      return new Response(
        JSON.stringify({ error: 'Server configuration error' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    const r2Endpoint = `https://${accountId}.r2.cloudflarestorage.com`
    const fileBuffer = await file.arrayBuffer()

    // Create AWS v4 signature for R2
    const region = 'auto'
    const service = 's3'
    const now = new Date()
    const dateString = now.toISOString().slice(0, 10).replace(/-/g, '')
    const timeString = now.toISOString().slice(0, 19).replace(/[-:]/g, '') + 'Z'

    const credentialScope = `${dateString}/${region}/${service}/aws4_request`
    const canonicalRequest = [
      'PUT',
      `/${bucketName}/${filename}`,
      '',
      `host:${accountId}.r2.cloudflarestorage.com`,
      `x-amz-content-sha256:UNSIGNED-PAYLOAD`,
      `x-amz-date:${timeString}`,
      '',
      'host;x-amz-content-sha256;x-amz-date',
      'UNSIGNED-PAYLOAD'
    ].join('\n')

    const encoder = new TextEncoder()
    const canonicalRequestHash = await crypto.subtle.digest('SHA-256', encoder.encode(canonicalRequest))
    const canonicalRequestHashHex = Array.from(new Uint8Array(canonicalRequestHash))
      .map(b => b.toString(16).padStart(2, '0')).join('')

    const stringToSign = [
      'AWS4-HMAC-SHA256',
      timeString,
      credentialScope,
      canonicalRequestHashHex
    ].join('\n')

    // Create signing key
    const kDate = await crypto.subtle.importKey(
      'raw',
      encoder.encode(`AWS4${secretAccessKey}`),
      { name: 'HMAC', hash: 'SHA-256' },
      false,
      ['sign']
    )
    const kDateSig = await crypto.subtle.sign('HMAC', kDate, encoder.encode(dateString))
    
    const kRegion = await crypto.subtle.importKey(
      'raw',
      kDateSig,
      { name: 'HMAC', hash: 'SHA-256' },
      false,
      ['sign']
    )
    const kRegionSig = await crypto.subtle.sign('HMAC', kRegion, encoder.encode(region))
    
    const kService = await crypto.subtle.importKey(
      'raw',
      kRegionSig,
      { name: 'HMAC', hash: 'SHA-256' },
      false,
      ['sign']
    )
    const kServiceSig = await crypto.subtle.sign('HMAC', kService, encoder.encode(service))
    
    const kSigning = await crypto.subtle.importKey(
      'raw',
      kServiceSig,
      { name: 'HMAC', hash: 'SHA-256' },
      false,
      ['sign']
    )
    const signature = await crypto.subtle.sign('HMAC', kSigning, encoder.encode(stringToSign))
    const signatureHex = Array.from(new Uint8Array(signature))
      .map(b => b.toString(16).padStart(2, '0')).join('')

    const authorization = `AWS4-HMAC-SHA256 Credential=${accessKeyId}/${credentialScope}, SignedHeaders=host;x-amz-content-sha256;x-amz-date, Signature=${signatureHex}`

    // Upload to R2
    const uploadResponse = await fetch(`${r2Endpoint}/${bucketName}/${filename}`, {
      method: 'PUT',
      headers: {
        'Authorization': authorization,
        'x-amz-content-sha256': 'UNSIGNED-PAYLOAD',
        'x-amz-date': timeString,
        'Content-Type': file.type,
      },
      body: fileBuffer,
    })

    if (!uploadResponse.ok) {
      console.error('R2 upload failed:', await uploadResponse.text())
      return new Response(
        JSON.stringify({ error: 'Failed to upload file' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    // Get current image count for order_index
    const { count } = await supabaseClient
      .from('images')
      .select('*', { count: 'exact', head: true })
      .eq('listing_id', listingId)

    const orderIndex = (count || 0) + 1

    // Save image metadata to database
    const imageUrl = `https://pub-${bucketName}.r2.dev/${filename}`
    const { data: imageData, error: imageError } = await supabaseClient
      .from('images')
      .insert({
        listing_id: listingId,
        url: imageUrl,
        filename: file.name,
        file_size: file.size,
        mime_type: file.type,
        alt_text: altText || '',
        is_primary: isPrimary,
        order_index: orderIndex,
      })
      .select()
      .single()

    if (imageError) {
      console.error('Database error:', imageError)
      return new Response(
        JSON.stringify({ error: 'Failed to save image metadata' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    console.log('Image uploaded successfully:', imageUrl)

    return new Response(
      JSON.stringify({ 
        success: true, 
        image: imageData,
        url: imageUrl 
      }),
      { 
        status: 200, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    )

  } catch (error) {
    console.error('Unexpected error:', error)
    return new Response(
      JSON.stringify({ error: 'Internal server error' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  }
})
