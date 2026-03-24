export async function uploadImage(body) {
  return {
    secure_url: body.file,
    url: body.file,
    filename: body.filename || null,
  };
}
