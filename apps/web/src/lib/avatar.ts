import sharp from 'sharp';

export async function prepareAvatar(bytes: Buffer) {
  if (!bytes.length || bytes.length > 5 * 1024 * 1024) throw new Error('Choose an image smaller than 5 MB.');
  const jpeg = bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255;
  const png = bytes.subarray(0, 8).equals(Buffer.from([137,80,78,71,13,10,26,10]));
  const webp = bytes.toString('ascii', 0, 4) === 'RIFF' && bytes.toString('ascii', 8, 12) === 'WEBP';
  if (!jpeg && !png && !webp) throw new Error('Unsupported image format.');
  const image = sharp(bytes, { limitInputPixels: 20000000, failOn: 'error', animated: false });
  const info = await image.metadata();
  if (!['jpeg', 'png', 'webp'].includes(info.format || '') || (info.pages || 1) > 1) throw new Error('Choose a still JPEG, PNG or WebP photo.');
  return image.rotate().resize(512, 512, { fit: 'cover' }).webp({ quality: 82 }).toBuffer();
}
