import {
  BlockPublicAccess,
  Bucket,
  BucketEncryption,
  IBucket,
} from 'aws-cdk-lib/aws-s3';
import { Duration, RemovalPolicy, Stack, StackProps } from 'aws-cdk-lib';
import { Construct } from 'constructs';
import {
  Distribution,
  SecurityPolicyProtocol,
  ViewerProtocolPolicy,
} from 'aws-cdk-lib/aws-cloudfront';
import { S3BucketOrigin } from 'aws-cdk-lib/aws-cloudfront-origins';
import { Certificate } from 'aws-cdk-lib/aws-certificatemanager';
import {
  ARecord,
  CnameRecord,
  HostedZone,
  RecordTarget,
} from 'aws-cdk-lib/aws-route53';
import * as targets from 'aws-cdk-lib/aws-route53-targets';

const certificateArn =
  'arn:aws:acm:us-east-1:233416806179:certificate/938a606b-fdcc-4614-9c0f-98c4370f2376';

export class DistributionStack extends Stack {
  public readonly bucket: IBucket;
  public readonly distributionId: string;

  constructor(app: Construct, id: string, props: StackProps) {
    super(app, id, props);
    // Private origin bucket: reachable only by CloudFront via OAC. No public
    // read and no S3 website endpoint (the website endpoint is HTTP-only and
    // cannot be locked down by OAC).
    this.bucket = new Bucket(this, 'deploy-bucket', {
      bucketName: 'dumbo-rumps-hosting-bucket',
      blockPublicAccess: BlockPublicAccess.BLOCK_ALL,
      encryption: BucketEncryption.S3_MANAGED,
      enforceSSL: true,
      removalPolicy: RemovalPolicy.DESTROY,
      autoDeleteObjects: true,
    });

    // const edgeLambda = new cloudfront.experimental.EdgeFunction(
    //   this,
    //   'request-url-proxy',
    //   {
    //     runtime: Runtime.NODEJS_14_X,
    //     handler: 'edge-lambda.main',
    //     code: Code.fromAsset(path.join(__dirname, '../src/', `edge-lambda`)),
    //     memorySize: 128,
    //     logRetention: RetentionDays.ONE_DAY,
    //     tracing: Tracing.DISABLED, // x-ray tracing
    //     currentVersionOptions: {
    //       removalPolicy: RemovalPolicy.DESTROY,
    //     },
    //   },
    // );

    const certificate = Certificate.fromCertificateArn(
      this,
      'cloudfront-ssl-certificate',
      certificateArn,
    );
    const distribution = new Distribution(this, 'distribution', {
      defaultBehavior: {
        // Creates an Origin Access Control (sigv4, always sign) and adds the
        // matching cloudfront.amazonaws.com bucket policy scoped to this
        // distribution's ARN.
        origin: S3BucketOrigin.withOriginAccessControl(this.bucket),
        // edgeLambdas: [
        //   {
        //     functionVersion: edgeLambda.currentVersion,
        //     eventType: LambdaEdgeEventType.VIEWER_REQUEST,
        //   },
        // ],
        viewerProtocolPolicy: ViewerProtocolPolicy.REDIRECT_TO_HTTPS,
      },
      certificate,
      defaultRootObject: 'index.html',
      domainNames: ['rumps.co.za', 'dumbo.rumps.co.za'],
      minimumProtocolVersion: SecurityPolicyProtocol.TLS_V1_2_2021,
      // SPA fallback. Without the S3 website endpoint, S3 answers unknown keys
      // with 403 (AccessDenied) rather than 404, so both are mapped.
      errorResponses: [
        {
          httpStatus: 403,
          responseHttpStatus: 200,
          responsePagePath: '/index.html',
          ttl: Duration.minutes(5),
        },
        {
          httpStatus: 404,
          responseHttpStatus: 200,
          responsePagePath: '/index.html',
          ttl: Duration.minutes(5),
        },
      ],
    });
    this.distributionId = distribution.distributionId;

    const hostedZone = HostedZone.fromHostedZoneAttributes(
      this,
      'hosted-zone',
      {
        hostedZoneId: 'Z036142518YPEQUNVL414',
        zoneName: 'rumps.co.za',
      },
    );

    new CnameRecord(this, 'dumbo', {
      zone: hostedZone,
      recordName: 'dumbo',
      domainName: distribution.distributionDomainName,
    });
    new ARecord(this, 'rumps.co.za', {
      zone: hostedZone,
      target: RecordTarget.fromAlias(
        new targets.CloudFrontTarget(distribution),
      ),
    });
  }
}
