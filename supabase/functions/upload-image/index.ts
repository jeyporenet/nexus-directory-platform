
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

Deno.serve(async (req) => {
  console.log('=== Image Upload Function Started ===')
  console.log('Request method:', req.method)
  console.log('Request URL:', req.url)
  console.log('Request headers:', Object.fromEntries(req.headers.entries()))

  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    console.log('Handling CORS preflight request')
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // Initialize Supabase client
    const supabaseUrl = Deno.env.get('SUPABASE_URL')
    const supabaseAnonKey = Deno.env.get('SUPABASE_ANON_KEY')
    
    console.log('Environment check:')
    console.log('- SUPABASE_URL exists:', !!supabaseUrl)
    console.log('- SUPABASE_ANON_KEY exists:', !!supabaseAnonKey)

    if (!supabaseUrl || !supabaseAnonKey) {
      console.error('Missing Supabase configuration')
      return new Response(
        JSON.stringify({ error: 'Server configuration error: Missing Supabase config' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    // Check authorization header
    const authHeader = req.headers.get('Authorization')
    console.log('Authorization header exists:', !!authHeader)
    console.log('Authorization header format:', authHeader ? `Bearer ${authHeader.substring(0, 20)}...` : 'None')

    if (!authHeader) {
      console.error('No authorization header provided')
      return new Response(
        JSON.stringify({ error: 'No authorization header provided' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    const supabaseClient = createClient(supabaseUrl, supabaseAnonKey, {
      global: {
        headers: { Authorization: authHeader },
      },
    })

    // Get the current user
    console.log('Getting user from auth header')
    const { data: { user }, error: userError } = await supabaseClient.auth.getUser()
    
    if (userError) {
      console.error('Authentication error:', userError)
      return new Response(
        JSON.stringify({ error: 'Authentication failed', details: userError.message }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    if (!user) {
      console.error('No user found in request')
      return new Response(
        JSON.stringify({ error: 'User not authenticated' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    console.log('User authenticated successfully:', user.id)

    // Parse form data
    console.log('Parsing form data')
    let formData
    try {
      formData = await req.formData()
      console.log('Form data keys:', Array.from(formData.keys()))
    } catch (error) {
      console.error('Error parsing form data:', error)
      return new Response(
        JSON.stringify({ error: 'Invalid form data', details: error.message }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    const file = formData.get('file') as File
    const listingId = formData.get('listingId') as string
    const isPrimary = formData.get('isPrimary') === 'true'
    const altText = formData.get('altText') as string

    console.log('Form data validation:')
    console.log('- File exists:', !!file)
    if (file) {
      console.log('- File name:', file.name)
      console.log('- File size:', file.size)
      console.log('- File type:', file.type)
    }
    console.log('- Listing ID:', listingId)
    console.log('- Is Primary:', isPrimary)
    console.log('- Alt Text:', altText)

    if (!file || !listingId) {
      console.error('Missing required fields - file:', !!file, 'listingId:', !!listingId)
      return new Response(
        JSON.stringify({ error: 'File and listing ID are required' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    // Validate file type and size
    const allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp']
    if (!allowedTypes.includes(file.type)) {
      console.error('Invalid file type:', file.type)
      return new Response(
        JSON.stringify({ error: 'Invalid file type. Please upload JPEG, PNG, GIF, or WebP images.' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    const maxSize = 10 * 1024 * 1024 // 10MB
    if (file.size > maxSize) {
      console.error('File too large:', file.size)
      return new Response(
        JSON.stringify({ error: 'File too large. Maximum size is 10MB.' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    // Verify user owns the listing
    console.log('Verifying listing ownership')
    const { data: listing, error: listingError } = await supabaseClient
      .from('listings')
      .select('id, owner_id')
      .eq('id', listingId)
      .eq('owner_id', user.id)
      .single()

    if (listingError) {
      console.error('Listing verification error:', listingError)
      return new Response(
        JSON.stringify({ error: 'Listing not found or access denied', details: listingError.message }),
        { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    console.log('Listing ownership verified successfully')

    // Check and validate Cloudflare R2 configuration
    const accountId = Deno.env.get('CLOUDFLARE_ACCOUNT_ID')
    const accessKeyId = Deno.env.get('CLOUDFLARE_R2_ACCESS_KEY_ID')
    const secretAccessKey = Deno.env.get('CLOUDFLARE_R2_SECRET_ACCESS_KEY')
    const bucketName = Deno.env.get('CLOUDFLARE_R2_BUCKET_NAME')
    const r2PublicUrl = Deno.env.get('CLOUDFLARE_R2_PUBLIC_URL')

    console.log('Cloudflare R2 configuration check:')
    console.log('- Account ID exists:', !!accountId, accountId ? `(${accountId.substring(0, 8)}...)` : '')
    console.log('- Access Key ID exists:', !!accessKeyId, accessKeyId ? `(${accessKeyId.substring(0, 8)}...)` : '')
    console.log('- Secret Access Key exists:', !!secretAccessKey, secretAccessKey ? `(${secretAccessKey.substring(0, 8)}...)` : '')
    console.log('- Bucket Name:', bucketName)
    console.log('- R2 Public URL:', r2PublicUrl)

    if (!accountId || !accessKeyId || !secretAccessKey || !bucketName || !r2PublicUrl) {
      console.error('Missing Cloudflare R2 configuration')
      const missing = []
      if (!accountId) missing.push('CLOUDFLARE_ACCOUNT_ID')
      if (!accessKeyId) missing.push('CLOUDFLARE_R2_ACCESS_KEY_ID')
      if (!secretAccessKey) missing.push('CLOUDFLARE_R2_SECRET_ACCESS_KEY')
      if (!bucketName) missing.push('CLOUDFLARE_R2_BUCKET_NAME')
      if (!r2PublicUrl) missing.push('CLOUDFLARE_R2_PUBLIC_URL')
      
      return new Response(
        JSON.stringify({ 
          error: 'Server configuration error: Missing Cloudflare R2 credentials',
          missing: missing
        }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    // Generate unique filename
    const timestamp = Date.now()
    const random = Math.random().toString(36).substring(2, 15)
    const extension = file.name.split('.').pop()
    const filename = `listing-${listingId}/${timestamp}-${random}.${extension}`

    console.log('Generated filename:', filename)

    // Prepare file for upload
    console.log('Converting file to buffer')
    const fileBuffer = await file.arrayBuffer()
    console.log('File buffer size:', fileBuffer.byteLength)

    // Create AWS v4 signature for R2
    console.log('Creating AWS signature for R2 upload')
    const r2Endpoint = `https://${accountId}.r2.cloudflarestorage.com`
    const region = 'auto'
    const service = 's3'
    const now = new Date()
    const dateString = now.toISOString().slice(0, 10).replace(/-/g, '')
    const timeString = now.toISOString().slice(0, 19).replace(/[-:]/g, '') + 'Z'

    console.log('AWS signature details:')
    console.log('- R2 Endpoint:', r2Endpoint)
    console.log('- Date String:', dateString)
    console.log('- Time String:', timeString)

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

    // Create signing key step by step
    console.log('Creating AWS signing key')
    const kDate = await crypto.subtle.importKey(
      'raw',
      encoder.encode(`AWS4${secretAccessKey}`),
      { name: 'HMAC', hash: 'SHA-256' },
      false,
      ['sign']
    )
    const kDateSig = await crypto.subtle.sign('HMAC', kDate, encoder.encode(dateString))
    
    const kRegion = await crypto.subtle.importKey('raw', kDateSig, { name: 'HMAC', hash: 'SHA-256' }, false, ['sign'])
    const kRegionSig = await crypto.subtle.sign('HMAC', kRegion, encoder.encode(region))
    
    const kService = await crypto.subtle.importKey('raw', kRegionSig, { name: 'HMAC', hash: 'SHA-256' }, false, ['sign'])
    const kServiceSig = await crypto.subtle.sign('HMAC', kService, encoder.encode(service))
    
    const kSigning = await crypto.subtle.importKey('raw', kServiceSig, { name: 'HMAC', hash: 'SHA-256' }, false, ['sign'])
    const signature = await crypto.subtle.sign('HMAC', kSigning, encoder.encode(stringToSign))
    const signatureHex = Array.from(new Uint8Array(signature)).map(b => b.toString(16).padStart(2, '0')).join('')

    const authorization = `AWS4-HMAC-SHA256 Credential=${accessKeyId}/${credentialScope}, SignedHeaders=host;x-amz-content-sha256;x-amz-date, Signature=${signatureHex}`

    console.log('AWS signature created successfully')

    // Upload to R2
    const uploadUrl = `${r2Endpoint}/${bucketName}/${filename}`
    console.log('Uploading to R2 URL:', uploadUrl)
    
    const uploadResponse = await fetch(uploadUrl, {
      method: 'PUT',
      headers: {
        'Authorization': authorization,
        'x-amz-content-sha256': 'UNSIGNED-PAYLOAD',
        'x-amz-date': timeString,
        'Content-Type': file.type,
      },
      body: fileBuffer,
    })

    console.log('R2 upload response status:', uploadResponse.status)
    console.log('R2 upload response headers:', Object.fromEntries(uploadResponse.headers.entries()))
    
    if (!uploadResponse.ok) {
      const errorText = await uploadResponse.text()
      console.error('R2 upload failed:', errorText)
      return new Response(
        JSON.stringify({ 
          error: 'Failed to upload file to storage',
          details: `Status: ${uploadResponse.status}, Response: ${errorText}`,
          r2Endpoint: r2Endpoint,
          bucketName: bucketName
        }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    console.log('File uploaded to R2 successfully')

    // Get current image count for order_index
    console.log('Getting current image count for listing')
    const { count, error: countError } = await supabaseClient
      .from('images')
      .select('*', { count: 'exact', head: true })
      .eq('listing_id', listingId)

    if (countError) {
      console.error('Error getting image count:', countError)
    }

    const orderIndex = (count || 0) + 1
    console.log('New image order index:', orderIndex)

    // Use the R2 public URL from environment variable
    const imageUrl = `${r2PublicUrl}/${filename}`
    console.log('Saving image metadata to database with URL:', imageUrl)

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
      console.error('Database error saving image metadata:', imageError)
      return new Response(
        JSON.stringify({ 
          error: 'Failed to save image metadata',
          details: imageError.message
        }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    console.log('Image metadata saved successfully:', imageData)
    console.log('=== Image Upload Function Completed Successfully ===')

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
    console.error('=== Unexpected error in image upload function ===')
    console.error('Error name:', error.name)
    console.error('Error message:', error.message)
    console.error('Error stack:', error.stack)
    
    return new Response(
      JSON.stringify({ 
        error: 'Internal server error',
        details: error.message,
        type: error.name
      }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  }
})
