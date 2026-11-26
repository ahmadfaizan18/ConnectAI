require("dotenv").config();
const User = require("../models/user.model");
const Token = require("../models/token.model");
const JwtStrategy = require("passport-jwt").Strategy,
  ExtractJwt = require("passport-jwt").ExtractJwt;
const passport = require("passport");
const opts = {};
const jwt = require("jsonwebtoken");
opts.jwtFromRequest = ExtractJwt.fromAuthHeaderAsBearerToken();
opts.secretOrKey = process.env.SECRET;

passport.use(
  new JwtStrategy(opts, async function (jwt_payload, done) {
    try {
      // Step 1: Identify user from access token's user ID (primary identity)
      let user = await User.findById(jwt_payload.id);

      // Step 2: If not found by ID and email present in payload, try by email (legacy fallback for old tokens)
      if (!user && jwt_payload.email) {
        user = await User.findOne({ email: jwt_payload.email });
      }

      if (!user) {
        return done(null, false);
      }

      // Step 3: Verify refresh token ownership - refresh token must belong to same user
      const refreshTokenFromDB = await Token.findOne({
        user: user._id,
      });

      if (!refreshTokenFromDB) {
        return done(null, false);
      }

      // Step 4: Cryptographic verification of refresh token signature
      let refreshPayload;
      try {
        refreshPayload = jwt.verify(
          refreshTokenFromDB.refreshToken,
          process.env.REFRESH_SECRET
        );
      } catch (err) {
        return done(null, false);
      }

      // Step 5: Verify refresh token's user ID matches the access token's user ID
      // This is the primary ownership check (not email comparison)
      // The refresh token payload uses 'id' field
      if (refreshPayload.id !== user._id.toString()) {
        return done(null, false);
      }

      // Step 6: Optional legacy email consistency check (only if both payloads have email)
      // Preserved for transition period; not relied upon as primary check
      if (jwt_payload.email && refreshPayload.email) {
        if (refreshPayload.email !== jwt_payload.email) {
          // Email mismatch but user IDs matched - still reject for safety
          return done(null, false);
        }
      }

      // Step 7: Expiration check (intact)
      const tokenExpiration = new Date(jwt_payload.exp * 1000);
      const now = new Date();
      const timeDifference = tokenExpiration.getTime() - now.getTime();

      if (timeDifference > 0 && timeDifference < 30 * 60 * 1000) {
        const payloadNew = {
          _id: user._id,
          email: user.email,
        };
        const newToken = jwt.sign(payloadNew, process.env.SECRET, {
          expiresIn: "6h",
        });

        return done(null, { user, newToken });
      }
      return done(null, { user });
    } catch (err) {
      return done(err, false);
    }
  })
);
