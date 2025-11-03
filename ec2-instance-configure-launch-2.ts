import { 
    EC2Client, 
    RunInstancesCommand,
    RunInstancesCommandOutput, 
    DescribeSecurityGroupsCommand, 
    _InstanceType,
    DescribeImagesCommand,
    ResourceType,
    StopInstancesCommand,
    TerminateInstancesCommand
} from "@aws-sdk/client-ec2";
import { config } from 'dotenv';

interface EC2InstanceResponse {
    Instances: {
        InstanceId: string;
    }[];
}

// Load environment variables
config();

const ec2_client = new EC2Client({ region: process.env.AWS_REGION || "us-west-2" });
const keyName = process.env.KEY_NAME || "faddah-default-key-pair";
const securityGroupIds = process.env.SECURITY_GROUP_ID || "sg-0d814247eccb78115";
const instanceName = process.env.INSTANCE_NAME || "the-faddah-default-instance";

// Function to get the latest Amazon Linux 2 AMI
async function getLatestAL2AMI() {
    try {
        const command = new DescribeImagesCommand({
            Filters: [
                {
                    Name: 'name',
                    Values: ['al2023-ami-*-x86_64']
                },
                {
                    Name: 'state',
                    Values: ['available']
                }
            ],
            Owners: ['amazon']
        });
        
        const response = await ec2_client.send(command);
        const images = response.Images?.sort((a, b) => 
            (b.CreationDate || '').localeCompare(a.CreationDate || '')
        );
        
        return images?.[0]?.ImageId;
    } catch (error) {
        console.error("Error fetching AMI:", error);
        throw error;
    }
}

async function launchEC2Instance() {
    try {
        const amiId = await getLatestAL2AMI();
        if (!amiId) throw new Error("Failed to get AMI ID");

        const userDataScript = `#!/bin/bash
echo "Hello, World!" > /tmp/hello.txt
`;

        const instanceParams = {
            ImageId: amiId,
            InstanceType: _InstanceType.t3a_nano, // Use the enum value instead of a string
            KeyName: keyName,
            SecurityGroupIds: [securityGroupIds], // Convert to array
            MinCount: 1,
            MaxCount: 1,
            TagSpecifications: [
                {
                    ResourceType: ResourceType.instance,
                    Tags: [
                        {
                            Key: "Name",
                            Value: instanceName
                        }
                    ]
                }
            ],
        };

        const runInstancesCommand = new RunInstancesCommand(instanceParams);
        const data = await ec2_client.send(runInstancesCommand);
        console.log("Instance created:", data.Instances?.[0]?.InstanceId);
        return data.Instances?.[0]?.InstanceId;
    } catch (error) {
        console.error("Error launching EC2 instance:", error);
        throw error;
    }
}

launchEC2Instance();

async function stopAndTerminateEC2Instance(instanceId: string) {
    try {
        // First stop the instance
        const stopCommand = new StopInstancesCommand({
            InstanceIds: [instanceId]
        });
        const stopResponse = await ec2_client.send(stopCommand);
        console.log("Instance stopped:", stopResponse);
        
        // Then terminate the instance
        const terminateCommand = new TerminateInstancesCommand({
            InstanceIds: [instanceId]
        });
        const terminateResponse = await ec2_client.send(terminateCommand);
        console.log("Instance terminated:", terminateResponse);
    } catch (error) {
        console.error("Error stopping and terminating EC2 instance:", error);
        throw error;
    }
}

// stopAndTerminateEC2Instance("i-038a5d96e9595a984")




