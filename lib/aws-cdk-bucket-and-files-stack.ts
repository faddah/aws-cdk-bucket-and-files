import * as cdk from '@aws-cdk/core';
import * as s3 from '@aws-cdk/aws-s3';
import * as s3deploy from '@aws-cdk/aws-s3-deployment';

export class YourProjectNameStack extends cdk.Stack {
  constructor(scope: cdk.Construct, id: string, props?: cdk.StackProps) {
    super(scope, id, props);

    // Create an S3 bucket
    const websiteBucket = new s3.Bucket(this, 'dandddiceroller-app-bucket', {
      websiteIndexDocument: 'index.html',
      publicReadAccess: true,
    });

    // Deploy local files to the S3 bucket
    new s3deploy.BucketDeployment(this, 'dandddiceroller-app-bucket', {
      sources: [s3deploy.Source.asset('./dice-roller-1')],
      destinationBucket: websiteBucket,
    });
  }
}
