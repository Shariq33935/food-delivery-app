# AWS setup (about 20 minutes, console only)

Replace BUCKET, REGION, ACCOUNT_ID and INSTANCE_ID with your own values.

## 1. S3 bucket
S3 > Create bucket. Keep **Block all public access** ON. Any region is fine.

## 2. EC2 role (lets the server read S3 and receive SSM commands)
IAM > Roles > Create role > AWS service > EC2. Attach `AmazonSSMManagedInstanceCore`, then add this inline policy:

```json
{
  "Version": "2012-10-17",
  "Statement": [
    { "Effect": "Allow", "Action": "s3:GetObject", "Resource": "arn:aws:s3:::BUCKET/builds/*" }
  ]
}
```
Name it `foodapp-ec2-role`.

## 3. EC2 instance
- AMI: **Amazon Linux 2023**, type `t2.micro` or `t3.micro`.
- IAM instance profile: `foodapp-ec2-role`.
- Security group: allow **HTTP (port 80)** from anywhere. SSH is not needed.
- Advanced details > **User data**: paste the contents of `infra/ec2-setup.sh`.
- Note the **Instance ID** and **Public IPv4 address**.

Check Systems Manager > Fleet Manager shows the instance as "Online" (takes a few minutes).

## 4. IAM user for GitHub Actions
IAM > Users > Create user `github-deployer` (no console access) > attach this policy > Security credentials > Create access key (use case: "Application running outside AWS").

```json
{
  "Version": "2012-10-17",
  "Statement": [
    { "Effect": "Allow", "Action": "s3:PutObject", "Resource": "arn:aws:s3:::BUCKET/builds/*" },
    { "Effect": "Allow", "Action": "ssm:SendCommand",
      "Resource": [
        "arn:aws:ssm:REGION::document/AWS-RunShellScript",
        "arn:aws:ec2:REGION:ACCOUNT_ID:instance/INSTANCE_ID"
      ] },
    { "Effect": "Allow", "Action": ["ssm:GetCommandInvocation", "ssm:ListCommandInvocations"], "Resource": "*" }
  ]
}
```

## 5. GitHub secrets
`AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY` (from step 4), `AWS_REGION` (e.g. `us-east-1`), `S3_BUCKET` (bucket name only), `EC2_INSTANCE_ID` (`i-...`), `APP_URL` (`http://<public-ip>`).

## Troubleshooting
- **Deploy: InvalidInstanceId** : the instance is not "Online" in Systems Manager. Check the role is attached and wait a few minutes.
- **Deploy: AccessDenied on S3** : the EC2 role policy bucket name is wrong.
- **Site does not open** : security group is missing port 80, or use `http://` not `https://`.
- **CodeQL fails** : the repo is private. Make it public or delete `codeql.yml`.
