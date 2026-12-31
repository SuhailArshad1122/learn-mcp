ALTER TABLE oauthResource ADD COLUMN accessTokenTtl INTEGER;
ALTER TABLE oauthResource ADD COLUMN refreshTokenTtl INTEGER;
ALTER TABLE oauthResource ADD COLUMN signingAlgorithm TEXT;
ALTER TABLE oauthResource ADD COLUMN signingKeyId TEXT;
ALTER TABLE oauthResource ADD COLUMN allowedScopes TEXT;
ALTER TABLE oauthResource ADD COLUMN customClaims TEXT;
ALTER TABLE oauthResource ADD COLUMN dpopBoundAccessTokensRequired INTEGER DEFAULT 0;
ALTER TABLE oauthResource ADD COLUMN disabled INTEGER DEFAULT 0;
ALTER TABLE oauthResource ADD COLUMN policyVersion INTEGER DEFAULT 1;