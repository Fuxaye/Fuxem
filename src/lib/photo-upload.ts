export type UploadProgress = {
  percent: number
  fileName: string
  index: number
  count: number
}

type ProgressHandler = (progress: UploadProgress) => void

function uploadMemberMedia(
  kind: 'photo' | 'video',
  file: File,
  onFileProgress?: (loaded: number, total: number) => void
): Promise<string> {
  const formData = new FormData()
  formData.append('kind', kind)
  formData.append('file', file)

  return new Promise((resolve, reject) => {
    const request = new XMLHttpRequest()
    request.open('POST', '/api/member/media/upload')
    request.upload.onprogress = (event) => {
      if (event.lengthComputable) {
        onFileProgress?.(event.loaded, event.total)
      }
    }
    request.onerror = () => reject(new Error(`${kind} upload failed.`))
    request.onload = () => {
      const payload = (() => {
        try {
          return JSON.parse(request.responseText) as { url?: string; error?: string }
        } catch {
          return null
        }
      })()

      if (request.status < 200 || request.status >= 300 || !payload?.url) {
        reject(new Error(payload?.error || `${kind} upload failed.`))
        return
      }

      resolve(payload.url)
    }
    request.send(formData)
  })
}

async function uploadFiles(
  kind: 'photo' | 'video',
  files: ArrayLike<File>,
  onProgress?: ProgressHandler
): Promise<string[]> {
  const list = Array.from(files)
  const uploadedUrls: string[] = []

  for (let index = 0; index < list.length; index += 1) {
    const file = list[index]
    const url = await uploadMemberMedia(kind, file, (loaded, total) => {
      const fraction = total > 0 ? loaded / total : 0
      const percent = ((index + fraction) / list.length) * 100
      onProgress?.({
        percent,
        fileName: file.name,
        index: index + 1,
        count: list.length,
      })
    })
    uploadedUrls.push(url)
    onProgress?.({
      percent: ((index + 1) / list.length) * 100,
      fileName: file.name,
      index: index + 1,
      count: list.length,
    })
  }

  return uploadedUrls
}

export async function uploadMemberMediaBlob(
  kind: 'photo' | 'video',
  blob: Blob,
  fileName: string,
  onProgress?: ProgressHandler
): Promise<string> {
  const file = new File([blob], fileName, { type: blob.type || 'application/octet-stream' })
  const [url] = await uploadFiles(kind, [file], onProgress)
  return url
}

export async function uploadProfilePhotos(
  _userId: string,
  files: ArrayLike<File>,
  onProgress?: ProgressHandler
): Promise<string[]> {
  return uploadFiles('photo', files, onProgress)
}

export async function uploadProfileVideos(
  _userId: string,
  files: ArrayLike<File>,
  onProgress?: ProgressHandler
): Promise<string[]> {
  return uploadFiles('video', files, onProgress)
}
