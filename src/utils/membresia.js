export const membresiaActiva = (user) =>
  ["Basic", "Premium"].includes(user?.membershipType) &&
  !!user?.membershipEndDate &&
  new Date(user.membershipEndDate) > new Date();
