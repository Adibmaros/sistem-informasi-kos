import { createClient } from '@supabase/supabase-js'

const MAX_FILE_SIZE = 5 * 1024 * 1024 // 5 MB
const ALLOWED_MIME = new Set(['image/jpeg', 'image/png', 'image/webp'])

export default defineEventHandler(async (event) => {
  await requireUserSession(event)

  const config = useRuntimeConfig()
  if (!config.supabaseUrl || !config.supabaseServiceKey) {
    throw createError({
      statusCode: 500,
      statusMessage: 'Konfigurasi Supabase Storage (SUPABASE_URL / SUPABASE_SERVICE_KEY) belum diatur'
    })
  }

  const parts = await readMultipartFormData(event)
  const file = parts?.find((p) => p.name === 'file')

  if (!file || !file.data) {
    throw createError({ statusCode: 400, statusMessage: 'File gambar wajib diunggah' })
  }

  if (!file.type || !ALLOWED_MIME.has(file.type)) {
    throw createError({ statusCode: 400, statusMessage: 'Format gambar harus JPG, PNG, atau WEBP' })
  }

  if (file.data.byteLength > MAX_FILE_SIZE) {
    throw createError({ statusCode: 400, statusMessage: 'Ukuran gambar maksimal 5 MB' })
  }

  const ext = file.type === 'image/png' ? 'png' : file.type === 'image/webp' ? 'webp' : 'jpg'
  const fileName = `kost/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`

  const supabase = createClient(config.supabaseUrl, config.supabaseServiceKey)
  const { error } = await supabase.storage
    .from(config.supabaseBucket || 'kost-images')
    .upload(fileName, file.data, {
      contentType: file.type,
      upsert: false
    })

  if (error) {
    throw createError({
      statusCode: 500,
      statusMessage: `Gagal mengunggah gambar: ${error.message}`
    })
  }

  const { data: urlData } = supabase.storage
    .from(config.supabaseBucket || 'kost-images')
    .getPublicUrl(fileName)

  return { url: urlData.publicUrl }
})
