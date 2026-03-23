import bcrypt

# Generate hash for 'admin123'
admin_hash = bcrypt.hashpw('admin123'.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')
print(f"Admin hash: {admin_hash}")

# Generate hash for 'password123'
password_hash = bcrypt.hashpw('password123'.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')
print(f"Password hash: {password_hash}")

print("\n--- SQL Commands ---")
print(f"UPDATE admin_users SET password_hash = '{admin_hash}' WHERE email = 'admin@pmis.gov.in';")
print(f"UPDATE students SET password_hash = '{password_hash}';")
print(f"UPDATE companies SET password_hash = '{password_hash}';")