const ROLE_HIERARCHY = {
  admin: 2
}

export function ensureRole(minRole) {
  return (req, res, next) => {

    if (!req.isAuthenticated()) {
      return res.redirect("/login")
    }

    const userLevel = ROLE_HIERARCHY[req.user.role]
    const requiredLevel = ROLE_HIERARCHY[minRole]

    if (userLevel >= requiredLevel) {
      return next()
    }

    
    return res.redirect("/")
  }
}