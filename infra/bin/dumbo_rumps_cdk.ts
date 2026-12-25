import * as cdk from 'aws-cdk-lib';
import * as dotenv from 'dotenv';
import { DistributionStack } from '../lib/distribution.stack';
import { GitHubDeployStack } from '../lib/github-deploy.stack';
dotenv.config();

const env = {
  region: process.env.CDK_DEFAULT_REGION,
  account: process.env.CDK_DEFAULT_ACCOUNT,
};

const app = new cdk.App();

new DistributionStack(app, DistributionStack.name, {
  env,
});

new GitHubDeployStack(app, GitHubDeployStack.name, {
  env,
});
