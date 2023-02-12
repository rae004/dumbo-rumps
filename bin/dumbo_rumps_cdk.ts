import * as cdk from 'aws-cdk-lib';
import * as dotenv from 'dotenv';
import { DistributionStack } from '../lib/distribution.stack';
import { PipelineStack } from '../lib/pipeline.stack';
dotenv.config();

const env = {
  region: process.env.CDK_DEFAULT_REGION,
  account: process.env.CDK_DEFAULT_ACCOUNT,
};

const app = new cdk.App();

const distribution = new DistributionStack(app, DistributionStack.name, {
  env,
});

new PipelineStack(app, PipelineStack.name, {
  bucket: distribution.bucket,
  distributionId: distribution.distributionId,
  env,
});
