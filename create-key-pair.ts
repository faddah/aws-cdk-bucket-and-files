import { 
    EC2Client, 
    CreateKeyPairCommand, 
    CreateKeyPairCommandOutput,
    DeleteKeyPairCommand,
    DeleteKeyPairCommandOutput,
    KeyType
} from "@aws-sdk/client-ec2";
import * as fs from 'fs';
import * as path from 'path';

async function createEC2KeyPair(keyName: string) {
    try {
        // Initialize the EC2 client
        const client = new EC2Client({});

        // Create the command with parameters
        const command = new CreateKeyPairCommand({
            KeyName: keyName,
            KeyType: KeyType.rsa,
        });

        // Send the command and get the response
        const response: CreateKeyPairCommandOutput = await client.send(command);

        // Extract key information
        const keyInfo = {
            response,
            keyName: response.KeyName,
            keyPairId: response.KeyPairId,
            keyMaterial: response.KeyMaterial
        };

        // Save the private key material to the project directory
        if (response.KeyMaterial) {
            // Get the current working directory
            const projectDir = process.cwd();
            
            // Create a 'keys' directory if it doesn't exist
            const keysDir = path.join(projectDir, 'keys');
            if (!fs.existsSync(keysDir)) {
                fs.mkdirSync(keysDir, { recursive: true });
            }

            // Create the full path for the key file
            const keyPath = path.join(keysDir, `${keyName}.pem`);
            
            // Write the key file
            fs.writeFileSync(keyPath, response.KeyMaterial, { encoding: 'utf8' });
            
            // Set appropriate permissions (read-only for owner)
            fs.chmodSync(keyPath, '400');
            
            console.log(`Key file saved to: ${keyPath}`);
        }

        return keyInfo;

    } catch (error) {
        if (error instanceof Error) {
            if (error.name === "InvalidKeyPair.Duplicate") {
                console.error(`Key pair '${keyName}' already exists`);
            } else {
                console.error("Error creating key pair:", error.message);
            }
        }
        throw error;
    }
}

// Usage example
async function main() {
    try {
        const keyName = process.env.KEY_NAME || "faddah-default-key-pair";
        const keyPairInfo = await createEC2KeyPair(keyName);
        
        console.log("Key Pair created successfully:");
        console.log(`Key Name: ${keyPairInfo.keyName}`);
        console.log(`Key Pair ID: ${keyPairInfo.keyPairId}`);
        console.log("Private key has been saved to .pem file");
    } catch (error) {
        console.error("Failed to create key pair:", error);
    }
}

main();


// Please write the code to delete the key pair with the given name from process.env.KEY_NAME
async function deleteEC2KeyPair(keyName: string) {
    try {
        const client = new EC2Client({});
        const command = new DeleteKeyPairCommand({
            KeyName: keyName
        });

        const response = await client.send(command);
        console.log("Key Pair deleted successfully:", response);
    } catch (error) {
        if (error instanceof Error) {
            if (error.name === "InvalidKeyPair.NotFound") {
                console.error(`Key pair '${keyName}' not found`);
            } else {
                console.error("Error deleting key pair:", error.message);
            }
        }
        throw error;
    }
}

async function deleteKeyPair() {
    try {
        const keyName = process.env.KEY_NAME || "faddah-default-key-pair";
        await deleteEC2KeyPair(keyName);
    } catch (error) {
        console.error("Failed to delete key pair:", error);
    }
}

// deleteKeyPair();

// Uncomment the following line to run the main functio


