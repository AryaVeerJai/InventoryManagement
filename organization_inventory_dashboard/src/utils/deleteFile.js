import AWS from 'aws-sdk'

// const S3_BUCKET = 'tanzivamernnew';
const S3_BUCKET = 'tanzivamern';
// const REGION = 'ap-south-1';
const REGION = 'us-east-1';


AWS.config.update({
    accessKeyId: process.env.REACT_APP_AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.REACT_APP_AWS_SECRET_ACCESS_KEY,
})

const s3 = new AWS.S3({
    params: { Bucket: S3_BUCKET },
    region: REGION,
})


export const deleteFile = (file) =>
    new Promise((resolve, reject) => {
        const params = {
            Bucket: S3_BUCKET,
            Key: file
        };


        s3.deleteObject(params, function (s3Err, data) {

            if (data) {
                console.log(`File deleted successfully at ${data}`)

                return resolve(data);

            }

            if (s3Err) {
                console.log(s3Err)
                return reject(s3Err)
            }
        });

    });
