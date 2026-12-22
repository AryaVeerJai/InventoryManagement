// Create,Send and Save the Token in Cookie

const { isBlocked } = require("../tenant/tenant");

const sendToken = async (user, statusCode, res) => {
  // deactivated in the management panel: no login
  if (await isBlocked(user._id).catch(() => true)) {
    const message = "Your account has been deactivated. Please contact administrator.";
    return res.status(403).json({ success: false, message, error: { message } });
  }
  //Create JWT Token

  const token = user.getJwtToken();

  //Option for Cooke

  // const options = {

  //   expires: new Date(
  //     Date.now() + 7 * 24 * 60 * 60 * 100
  //   ),
  //   httpOnly: true
  // }

    // Cookie Options
  const options = {
    expires: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days
    httpOnly: true,       // Restrict access to HTTP(S) requests
    secure: process.env.COOKIE_SECURE === "true", // Secure cookie for production
    sameSite: 'strict',      // Prevent CSRF attacks
  };

  // console.log("token1",token);

  res
    .status(statusCode)
    .cookie("token", token, options)
    .cookie("type", "user", options)
    .json({
      success: true,
      message: "Login successfully",
      user: { ...user.toObject(), password: undefined },
      token:token
    });
};

module.exports = sendToken;
