import argon2 from "argon2-browser/dist/argon2-bundled.min.js"

interface Keys{
    authKey: Uint8Array,
    fileKey: Uint8Array
}
class generateKeys {
    private static readonly encoder = new TextEncoder();
    private static readonly emptySalt = new Uint8Array(0);
    private static importedMasterKey: CryptoKey | null = null;


    public static async generate(inputPassword:string,inputSalt:Uint8Array): Promise<Keys>{

        const masterKey = await this.generateMasterKey(inputPassword, inputSalt)

        try{
        this.importedMasterKey = await window.crypto.subtle.importKey(
                "raw",
                 masterKey as BufferSource,
                { name: "HKDF" },
                false,
                ["deriveBits"]
        );
        return {
            authKey: await this.generateAuthKey(),
            fileKey: await this.generateFileKey()
        };
        }finally {
            this.importedMasterKey = null;
        }
    }

    private static async generateMasterKey(inputPassword:string,inputSalt:Uint8Array): Promise<Uint8Array> {
        const result =  await argon2.hash({
            type: argon2.ArgonType.Argon2id,
            pass: inputPassword,
            salt: inputSalt,
            parallelism: 4,
            mem: 2 ** 16,
            time: 3,
            hashLen: 32
        });
        return result.hash;
    }
    private static async generateAuthKey(): Promise<Uint8Array> {
        if(!this.importedMasterKey) throw new Error("Master key is not generated");
        return new Uint8Array(await window.crypto.subtle.deriveBits({
            name: "HKDF",
            hash: "SHA-256",
            salt: this.emptySalt,
            info: this.encoder.encode("authentication-key")
        }, this.importedMasterKey, 256));
    }

    private static async generateFileKey(): Promise<Uint8Array> {
        if(!this.importedMasterKey) throw new Error("Master key is not generated");
        return new Uint8Array(await window.crypto.subtle.deriveBits({
            name: "HKDF",
            hash: "SHA-256",
            salt: this.emptySalt,
            info: this.encoder.encode("file-encryption-key")
        }, this.importedMasterKey, 256));
    }
}




export default generateKeys;