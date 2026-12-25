import { App } from 'aws-cdk-lib';
import { Match, Template } from 'aws-cdk-lib/assertions';
import { DistributionStack } from '../lib/distribution.stack';

const stack = new DistributionStack(new App(), 'DistributionStack', {
  env: { account: '123456789012', region: 'us-east-1' },
});
const template = Template.fromStack(stack);

test('the bucket blocks all public access and is encrypted', () => {
  template.hasResourceProperties('AWS::S3::Bucket', {
    BucketName: 'dumbo-rumps-hosting-bucket',
    PublicAccessBlockConfiguration: {
      BlockPublicAcls: true,
      BlockPublicPolicy: true,
      IgnorePublicAcls: true,
      RestrictPublicBuckets: true,
    },
    BucketEncryption: Match.anyValue(),
    WebsiteConfiguration: Match.absent(),
  });
});

test('the bucket refuses plain HTTP', () => {
  template.hasResourceProperties('AWS::S3::BucketPolicy', {
    PolicyDocument: {
      Statement: Match.arrayWith([
        Match.objectLike({
          Effect: 'Deny',
          Condition: { Bool: { 'aws:SecureTransport': 'false' } },
        }),
      ]),
    },
  });
});

test('CloudFront reaches the bucket through origin access control', () => {
  template.resourceCountIs('AWS::CloudFront::OriginAccessControl', 1);
});

test('the distribution serves both domains over modern HTTPS', () => {
  template.hasResourceProperties('AWS::CloudFront::Distribution', {
    DistributionConfig: {
      Aliases: ['rumps.co.za', 'dumbo.rumps.co.za'],
      DefaultRootObject: 'index.html',
      DefaultCacheBehavior: { ViewerProtocolPolicy: 'redirect-to-https' },
      ViewerCertificate: { MinimumProtocolVersion: 'TLSv1.2_2021' },
    },
  });
});

test('unknown paths fall back to the app', () => {
  template.hasResourceProperties('AWS::CloudFront::Distribution', {
    DistributionConfig: {
      CustomErrorResponses: [403, 404].map((code) =>
        Match.objectLike({
          ErrorCode: code,
          ResponseCode: 200,
          ResponsePagePath: '/index.html',
        }),
      ),
    },
  });
});

test('both domain names point at the distribution', () => {
  template.hasResourceProperties('AWS::Route53::RecordSet', {
    Name: 'rumps.co.za.',
    Type: 'A',
  });
  template.hasResourceProperties('AWS::Route53::RecordSet', {
    Name: 'dumbo.rumps.co.za.',
    Type: 'CNAME',
  });
});
