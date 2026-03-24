import { uploadImage } from '../services/upload.service.js';
import { ok } from '../utils/http.js';

export async function uploadImageAction(req, res) {
  return ok(res, await uploadImage(req.body));
}
