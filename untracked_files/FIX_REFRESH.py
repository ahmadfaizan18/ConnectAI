import re

with open('server/controllers/user.controller.js', 'r') as f:
    content = f.read()

# Define the exact old string pattern
old = """    const refreshTokenExpiresAt =
      jwt.decode(existingToken.refreshToken).exp * 1000;
    if (Date.now() >= refreshTokenExpiresAt) {
      await existingToken.deleteOne();
      return res.status(401).json({
        message: "Expired refresh token",
      });
    }

    const payload = {
      id: existingUser._id,
      email: existingUser.email,
    };

    const accessToken = jwt.sign(payload, process.env.SECRET, { expiresIn: "6h" });"""

new = """    # Step 1: Cryptographic verification of refresh token signature using refresh secret
    let refreshPayload;
    try:
      refreshPayload = jwt.verify(
        existingToken.refreshToken,
        process.env.REFRESH_SECRET
      )
    except Exception:
      await existingToken.deleteOne()
      return res.status(401).json({
        message: "Invalid refresh token",
      })

    # Step 2: Check expiration
    refreshTokenExpiresAt = refreshPayload.exp * 1000
    if Date.now() >= refreshTokenExpiresAt:
      await existingToken.deleteOne()
      return res.status(401).json({
        message: "Expired refresh token",
      })

    # Step 3: Verify refresh token's user ID matches the user from Token model lookup
    # This is the primary ownership check (not email comparison)
    # The refresh token payload uses 'id' field
    if refreshPayload.id !== existingUser._id.toString():
      await existingToken.deleteOne()
      return res.status(401).json({
        message: "Invalid refresh token",
      })

    # Step 3.5: Build access token payload with ID only (email omitted for new tokens)
    # (backward compatible via Passport strategy fallback)
    const payload = {
      id: existingUser._id,
    }

    const accessToken = jwt.sign(payload, process.env.SECRET, { expiresIn: "6h" })"""

if old in content:
    content = content.replace(old, new)
    with open('server/controllers/user.controller.js', 'w') as f:
        f.write(content)
    print('SUCCESS')
else:
    print('FAIL - old string not found')
    # Try to find the jwt.decode line
    idx = content.find('jwt.decode')
    if idx > 0:
        print('Found jwt.decode at index', idx)
        print('Context:')
        print(content[idx-50:idx+300])