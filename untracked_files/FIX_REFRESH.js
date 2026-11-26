var fs = require('fs');
var c = fs.readFileSync('server/controllers/user.controller.js', 'utf8');

var old = "const refreshTokenExpiresAt =\\n      jwt.decode(existingToken.refreshToken).exp * 1000;\\n    if (Date.now() >= refreshTokenExpiresAt) {\\n      await existingToken.deleteOne();\\n      return res.status(401).json({\\n        message: \\\"Expired refresh token\\\",\\n      });\\n    }\\n\\n    const payload = {\\n      id: existingUser._id,\\n      email: existingUser.email,\\n    };\\n\\n    const accessToken = jwt.sign(payload, process.env.SECRET, { expiresIn: \\\"6h\\\" });";

var newSection = "// Step 1: Cryptographic verification of refresh token signature using refresh secret\\n    let refreshPayload;\\n    try {\\n      refreshPayload = jwt.verify(\\n        existingToken.refreshToken,\\n        process.env.REFRESH_SECRET\\n      );\\n    } catch (err) {\\n      // Invalid signature - token tampered or from wrong system\\n      await existingToken.deleteOne();\\n      return res.status(401).json({\\n        message: \\\"Invalid refresh token\\\",\\n      });\\n    }\\n\\n    // Step 2: Check expiration\\n    const refreshTokenExpiresAt = refreshPayload.exp * 1000;\\n    if (Date.now() >= refreshTokenExpiresAt) {\\n      await existingToken.deleteOne();\\n      return res.status(401).json({\\n        message: \\\"Expired refresh token\\\",\\n      });\\n    }\\n\\n    // Step 3: Verify refresh token's user ID matches the user from Token model lookup\\n    // This is the primary ownership check (not email comparison)\\n    // The refresh token payload uses 'id' field\\n    if (refreshPayload.id !== existingUser._id.toString()) {\\n      await existingToken.deleteOne();\\n      return res.status(401).json({\\n        message: \\\"Invalid refresh token\\\",\\n      });\\n    }\\n\\n    // Step 3.5: Build access token payload with ID only (email omitted for new tokens)\\n    # (backward compatible via Passport strategy fallback)\\n    const payload = {\\n      id: existingUser._id,\\n    };\\n\\n    const accessToken = jwt.sign(payload, process.env.SECRET, { expiresIn: \\\"6h\\\" });";

if (c.includes(old)) {
  c = c.replace(old, newSection);
  fs.writeFileSync('server/controllers/user.controller.js', c);
  console.log('Patch applied successfully');
} else {
  console.log('Old string not found - showing context');
  var idx = c.indexOf('const refreshTokenExpiresAt');
  if (idx > 0) {
    console.log('Found at index', idx);
    console.log('Context:');
    console.log(c.substring(idx-50, idx+300));
  }
}