from argon2 import PasswordHasher
from argon2.low_level import hash_secret_raw, Type
from cryptography.hazmat.primitives import hashes
from cryptography.hazmat.primitives.kdf.hkdf import HKDF

'''
How Authentication Key works
Plain Text Password + E-mail >
Argon2id hash (Master Key) >
HKDF256(info=authentication_key) + Random salt >
Argon2id hash > Database

'''
PASSWORD:str = "test123"
EMAIL:str = "test@test.com".lower()


# Generate Master Key
master_key:bytes = hash_secret_raw(
    secret=PASSWORD.encode("utf-8"),
    salt=EMAIL.encode("utf-8"),
    time_cost=3,
    memory_cost=65536,
    parallelism=4,
    hash_len=32,
    type=Type.ID,
)


# Generate Auth Key
hkdf = HKDF(
    algorithm=hashes.SHA256(),
    length=32,
    salt=None,  # Matches new Uint8Array(0) in Web Crypto
    info=bytes("authentication-key", "utf-8"),
)

auth_key = hkdf.derive(master_key)


hasher = PasswordHasher(
        time_cost=3,
        memory_cost=65536,
        parallelism=4,
        hash_len=32,
        salt_len=16
)


# Generate hash from Auth Key
auth_key_hash = hasher.hash(auth_key)

print(f"Auth Key hash: {auth_key_hash}")

