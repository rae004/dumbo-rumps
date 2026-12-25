import { Stack, StackProps } from 'aws-cdk-lib';
import * as iam from 'aws-cdk-lib/aws-iam';
import { Construct } from 'constructs';

const repository = 'rae004/dumbo-rumps';
const environment = 'production';
const bucketName = 'dumbo-rumps-hosting-bucket';
const distributionId = 'E1ZDRUVLI7DKS8';

// The role the release workflow assumes to deploy. It is its own stack, and
// CI never deploys it: change it by hand with
// `yarn cdk deploy GitHubDeployStack --exclusively`.
export class GitHubDeployStack extends Stack {
  constructor(scope: Construct, id: string, props: StackProps) {
    super(scope, id, props);

    const provider = `arn:aws:iam::${this.account}:oidc-provider/token.actions.githubusercontent.com`;

    // Only a job in the `production` environment can assume it. That
    // environment is limited to main and waits for approval.
    const role = new iam.Role(this, 'deploy-role', {
      roleName: 'dumbo-rumps-github-deploy',
      assumedBy: new iam.WebIdentityPrincipal(provider, {
        StringEquals: {
          'token.actions.githubusercontent.com:aud': 'sts.amazonaws.com',
          'token.actions.githubusercontent.com:sub': `repo:${repository}:environment:${environment}`,
        },
      }),
    });

    // `cdk deploy` works through the CDK bootstrap roles. The bootstrap deploy
    // role can deploy any stack in the account, so the trust above is what
    // protects it.
    role.addToPolicy(
      new iam.PolicyStatement({
        actions: ['sts:AssumeRole'],
        resources: ['deploy', 'file-publishing', 'lookup'].map(
          (name) =>
            `arn:aws:iam::${this.account}:role/cdk-hnb659fds-${name}-role-${this.account}-${this.region}`,
        ),
      }),
    );
    role.addToPolicy(
      new iam.PolicyStatement({
        actions: ['s3:ListBucket'],
        resources: [`arn:aws:s3:::${bucketName}`],
      }),
    );
    role.addToPolicy(
      new iam.PolicyStatement({
        actions: ['s3:PutObject', 's3:DeleteObject'],
        resources: [`arn:aws:s3:::${bucketName}/*`],
      }),
    );
    role.addToPolicy(
      new iam.PolicyStatement({
        actions: ['cloudfront:CreateInvalidation'],
        resources: [
          `arn:aws:cloudfront::${this.account}:distribution/${distributionId}`,
        ],
      }),
    );
  }
}
