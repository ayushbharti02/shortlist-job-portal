export async function publicUser(user) {
  await user.populate('company');
  const o = user.toObject();
  delete o.password;
  o.savedJobs = (o.savedJobs || []).map(String);
  return o;
}
