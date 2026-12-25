import { App } from 'aws-cdk-lib';
import { Match, Template } from 'aws-cdk-lib/assertions';
import { GitHubDeployStack } from '../lib/github-deploy.stack';

const stack = new GitHubDeployStack(new App(), 'GitHubDeployStack', {
  env: { account: '123456789012', region: 'us-east-1' },
});
const template = Template.fromStack(stack);

test('only the production environment of this repo can assume the role', () => {
  template.hasResourceProperties('AWS::IAM::Role', {
    AssumeRolePolicyDocument: {
      Statement: [
        Match.objectLike({
          Action: 'sts:AssumeRoleWithWebIdentity',
          Condition: {
            StringEquals: {
              'token.actions.githubusercontent.com:aud': 'sts.amazonaws.com',
              'token.actions.githubusercontent.com:sub':
                'repo:rae004/dumbo-rumps:environment:production',
            },
          },
        }),
      ],
    },
  });
});

test('no statement grants every action or every resource', () => {
  const policies = template.findResources('AWS::IAM::Policy');
  const statements = Object.values(policies).flatMap(
    (policy) => policy.Properties.PolicyDocument.Statement,
  );

  expect(statements).toHaveLength(4);
  for (const { Action, Resource } of statements) {
    expect([Action].flat()).not.toContain('*');
    expect([Resource].flat()).not.toContain('*');
  }
});
