// scripts/deploy-chunks.js
const webpack = require('webpack');
const AWS = require('aws-sdk');
const fs = require('fs');
const path = require('path');

const s3 = new AWS.S3({
  accessKeyId: process.env.AWS_ACCESS_KEY_ID,
  secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  region: 'eu-west-1',
});

async function buildAndDeploy() {
  // 1. Build dos chunks
  const config = require('../webpack.config.js')({
    mode: 'production',
    platform: 'android',
    minimize: true,
  });

  const compiler = webpack(config);

  await new Promise((resolve, reject) => {
    compiler.run((err, stats) => {
      if (err) reject(err);
      else resolve(stats);
    }); 
  });

  // 2. Upload para S3
  const buildDir = './build/android';
  const files = fs.readdirSync(buildDir);

  for (const file of files) {
    if (file.endsWith('.chunk.bundle')) {
      const filePath = path.join(buildDir, file);
      const fileContent = fs.readFileSync(filePath);

      await s3
        .upload({
          Bucket: 'your-app-chunks',
          Key: `chunks/v1.0.0/${file}`,
          Body: fileContent,
          ContentType: 'application/javascript',
          CacheControl: 'max-age=31536000', // 1 ano
        })
        .promise();

      console.log(`✅ Uploaded: ${file}`);
    }
  }
}

buildAndDeploy().catch(console.error);
