import { UserData } from './node_modules/@aws-sdk/client-ec2/dist-types/models/models_7.d';
// In the AWS SDK for TypeScript, create and configure an EC2 instance for the us-west-2 (Oregon) region and configure it to launch an Amazon Linux 2 instance with the t2.micro instance type. The configuration is done uusing  the `EC2Client` and `RunInstancesCommand` classes. The configuration is done using the `EC2Client` and `RunInstancesCommand` classes.
import { EC2Client, RunInstancesCommand, DescribeSecurityGroupsCommand, InstanceType } from "@aws-sdk/client-ec2";
import { Upload } from "@aws-sdk/lib-storage";
import * as fs from 'fs';
import * as path from 'path';
import * as process from 'process';
import * as readline from 'readline';
import * as util from 'util';
import { exec } from 'child_process';
import { promisify } from 'util';
import { get } from "http";
const execPromise = promisify(exec);

/* * * * * * * * * * * * * 
// Using the AWS SDK in TypeScript, create a function that will fetch for me the names and ARNs of all my EC2 Secuirty Groups in the us-west-2 region.
async function getSecurityGroups() {
    try {
        const command = new DescribeSecurityGroupsCommand({});
        const response = await ec2_client.send(command);
        return response.SecurityGroups;
    } catch (error) {
        console.error("Error fetching security groups:", error);
    }
}

// Create a main function to properly use async/await
async function main() {
    console.log("Fetching security groups...");
    const securityGroups = await getSecurityGroups();
    console.log(JSON.stringify(securityGroups), null, 2);
}

main().catch(error => console.error("Error:", error));
* * * * * * * * * * * * * * * */

const ec2_client = new EC2Client({ region: process.env.AWS_REGION || "us-west-2" });
const instanceType = "t2.micro";
const amiId = "ami-0c55b159cbfafe1f0"; // Amazon Linux 2 AMI (HVM), SSD Volume Type
const keyName = "faddah-default-key"; // Replace with your key pair name
const securityGroupIds = ["sg-0866c63d84c5e5bf1"]; // Replace with your security group ID
const instanceName = "faddah-ec2-test-instance";
const userDataScript = `#!/bin/bash
echo "Hello, World!" > /tmp/hello.txt
`;
const instanceParams = {
    ImageId: amiId,
    InstanceType: instanceType.T2_MICRO,
    KeyName: keyName,
    SecurityGroupIds: securityGroupIds,
    MinCount: 1,
    MaxCount: 1,
    UserData: Buffer.from(userDataScript).toString('base64'),
    TagSpecifications: [
        {
            ResourceType: "instance",
            Tags: [
                {
                    Key: "Name",
                    Value: instanceName
                }
            ]
        }
    ]
};

const runInstancesCommand = new RunInstancesCommand(instanceParams);

interface EC2InstanceResponse {
    Instances: Array<{
        InstanceId?: string;
    }>;
}

ec2_client.send(runInstancesCommand)
        .then((data: EC2InstanceResponse) => {
                console.log("Instance created:", data.Instances[0].InstanceId);
        })
        .catch((error: Error) => {
                console.error("Error creating instance:", error);
        });


