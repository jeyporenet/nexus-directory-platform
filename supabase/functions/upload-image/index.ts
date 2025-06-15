
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

// Helper function to validate image URL
async function validateImageUrl(url: string): Promise<boolean> {
  try {
    const response = await fetch(url, { method: 'HEAD' });
    return response.ok && response.headers.get('content-type')?.startsWith('image/');
  } catch (error) {
    console.error('URL validation failed:', error);
    return false;
  }
}

// Helper function to get the best Google Drive URL format
function getGoogleDriveImageUrl(fileId: string): string {
  // Use the thumbnail API which is more reliable for image display
  return `https://drive.google.com/thumbnail?id=${fileId}&sz=w1000`;
}

Deno.serve(async (req) => {
  console.log('=== Image Upload Function Started ===')
  console.log('Request method:', req.method)
  console.log('Request URL:', req.url)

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

    // Check Google Drive configuration
    const serviceAccountKey = Deno.env.get('GOOGLE_DRIVE_SERVICE_ACCOUNT_KEY')
    const folderId = Deno.env.get('GOOGLE_DRIVE_FOLDER_ID')

    console.log('Google Drive configuration check:')
    console.log('- Service Account Key exists:', !!serviceAccountKey)
    console.log('- Folder ID:', folderId)

    if (!serviceAccountKey || !folderId) {
      console.error('Missing Google Drive configuration')
      const missing = []
      if (!serviceAccountKey) missing.push('GOOGLE_DRIVE_SERVICE_ACCOUNT_KEY')
      if (!folderId) missing.push('GOOGLE_DRIVE_FOLDER_ID')
      
      return new Response(
        JSON.stringify({ 
          error: 'Server configuration error: Missing Google Drive credentials',
          missing: missing
        }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    // Parse service account credentials
    let credentials
    try {
      credentials = JSON.parse(serviceAccountKey)
      console.log('Service account email:', credentials.client_email)
    } catch (error) {
      console.error('Invalid service account key format:', error)
      return new Response(
        JSON.stringify({ error: 'Invalid service account key format' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    // Generate unique filename
    const timestamp = Date.now()
    const random = Math.random().toString(36).substring(2, 15)
    const extension = file.name.split('.').pop()
    const filename = `listing-${listingId}-${timestamp}-${random}.${extension}`

    console.log('Generated filename:', filename)

    // Create JWT for Google Drive API authentication
    console.log('Creating JWT for Google Drive API')
    const now = Math.floor(Date.now() / 1000)
    const jwtHeader = {
      alg: 'RS256',
      typ: 'JWT'
    }
    
    const jwtPayload = {
      iss: credentials.client_email,
      scope: 'https://www.googleapis.com/auth/drive.file',
      aud: 'https://oauth2.googleapis.com/token',
      exp: now + 3600,
      iat: now
    }

    // Encode JWT header and payload
    const encoder = new TextEncoder()
    const jwtHeaderEncoded = btoa(JSON.stringify(jwtHeader)).replace(/=/g, '').replace(/\+/g, '-').replace(/\//g, '_')
    const jwtPayloadEncoded = btoa(JSON.stringify(jwtPayload)).replace(/=/g, '').replace(/\+/g, '-').replace(/\//g, '_')
    const jwtData = `${jwtHeaderEncoded}.${jwtPayloadEncoded}`

    // Import private key for signing
    const privateKeyPem = credentials.private_key
    const privateKeyFormatted = privateKeyPem
      .replace(/-----BEGIN PRIVATE KEY-----/, '')
      .replace(/-----END PRIVATE KEY-----/, '')
      .replace(/\s/g, '')

    const privateKeyBuffer = Uint8Array.from(atob(privateKeyFormatted), c => c.charCodeAt(0))
    
    const cryptoKey = await crypto.subtle.importKey(
      'pkcs8',
      privateKeyBuffer,
      {
        name: 'RSASSA-PKCS1-v1_5',
        hash: 'SHA-256',
      },
      false,
      ['sign']
    )

    // Sign the JWT
    const signature = await crypto.subtle.sign(
      'RSASSA-PKCS1-v1_5',
      cryptoKey,
      encoder.encode(jwtData)
    )

    const signatureBase64 = btoa(String.fromCharCode(...new Uint8Array(signature)))
      .replace(/=/g, '').replace(/\+/g, '-').replace(/\//g, '_')

    const jwt = `${jwtData}.${signatureBase64}`

    // Get access token
    console.log('Getting Google Drive access token')
    const tokenResponse = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: `grant_type=urn:ietf:params:oauth:grant-type:jwt-bearer&assertion=${jwt}`,
    })

    if (!tokenResponse.ok) {
      const tokenError = await tokenResponse.text()
      console.error('Failed to get access token:', tokenError)
      return new Response(
        JSON.stringify({ error: 'Failed to authenticate with Google Drive' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    const tokenData = await tokenResponse.json()
    const accessToken = tokenData.access_token
    console.log('Access token obtained successfully')

    // Upload file to Google Drive
    console.log('Uploading file to Google Drive')
    const fileBuffer = await file.arrayBuffer()
    
    const metadata = {
      name: filename,
      parents: [folderId]
    }

    const form = new FormData()
    form.append('metadata', new Blob([JSON.stringify(metadata)], { type: 'application/json' }))
    form.append('file', new Blob([fileBuffer], { type: file.type }))

    const uploadResponse = await fetch('https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${accessToken}`,
      },
      body: form,
    })

    if (!uploadResponse.ok) {
      const uploadError = await uploadResponse.text()
      console.error('Google Drive upload failed:', uploadError)
      return new Response(
        JSON.stringify({ error: 'Failed to upload file to Google Drive', details: uploadError }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    const uploadResult = await uploadResponse.json()
    const fileId = uploadResult.id
    console.log('File uploaded to Google Drive successfully, file ID:', fileId)

    // Make file publicly viewable
    console.log('Making file publicly viewable')
    const permissionResponse = await fetch(`https://www.googleapis.com/drive/v3/files/${fileId}/permissions`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        role: 'reader',
        type: 'anyone'
      }),
    })

    if (!permissionResponse.ok) {
      const permissionError = await permissionResponse.text()
      console.error('Failed to make file public:', permissionError)
    }

    // Create the optimized Google Drive URL for direct image embedding
    const imageUrl = getGoogleDriveImageUrl(fileId)
    console.log('Generated optimized image URL:', imageUrl)

    // Validate the image URL
    console.log('Validating image URL accessibility')
    const isUrlValid = await validateImageUrl(imageUrl)
    console.log('URL validation result:', isUrlValid)

    if (!isUrlValid) {
      console.warn('Generated URL failed validation, but proceeding anyway')
    }

    // If this is marked as primary, unset other primary images first
    if (isPrimary) {
      console.log('Unsetting other primary images for this listing')
      const { error: updateError } = await supabaseClient
        .from('images')
        .update({ is_primary: false })
        .eq('listing_id', listingId)
        .neq('id', 'placeholder') // This will be replaced by the actual image ID

      if (updateError) {
        console.error('Error unsetting primary images:', updateError)
      }
    }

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

    // Save image metadata to database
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

    // The database trigger will automatically update the listings.primary_photo field
    // if this image is marked as primary, so we don't need to do it manually here

    console.log('=== Image Upload Function Completed Successfully ===')

    return new Response(
      JSON.stringify({ 
        success: true, 
        image: imageData,
        url: imageUrl,
        driveFileId: fileId,
        urlValidation: isUrlValid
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
