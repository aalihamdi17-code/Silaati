import fs from 'fs';
try {
  const data = fs.readFileSync('input_file_0.png');
  console.log(data.toString('base64'));
} catch (e) {
  console.error(e);
}
