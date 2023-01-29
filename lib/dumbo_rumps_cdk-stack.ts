import * as cdk from 'aws-cdk-lib';
import { Construct } from 'constructs';
// import * as sqs from 'aws-cdk-lib/aws-sqs';

export class DumboRumpsCdkStack extends cdk.Stack {
  constructor(scope: Construct, id: string, props?: cdk.StackProps) {
    super(scope, id, props);


  const websiteBucket = new cdk.s3.Bucket(this, 'MyBucket', {
    websiteIndexDocument: 'index.html',
    publicReadAccess: false
  });

  new s3deploy.BucketDeployment(this, 'DeployWebsite', {
    sources: [s3deploy.Source.asset('../app/.vitepress/dist')],
    destinationBucket: websiteBucket,
  });

    // The code that defines your stack goes here

    // example resource
    // const queue = new sqs.Queue(this, 'DumboRumpsCdkQueue', {
    //   visibilityTimeout: cdk.Duration.seconds(300)
    // });
  }
}
