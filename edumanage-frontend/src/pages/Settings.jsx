
function Settings() {
  return (
    <div className="page-content">
      <h1>Settings</h1>
      <p>Manage institute settings.</p>

      <div className="form-card">
        <label>Institute Name</label>
        <input type="text" placeholder="Enter Institute Name" />

        <label>Admin Name</label>
        <input type="text" placeholder="Enter Admin Name" />

        <label>Email</label>
        <input type="email" placeholder="Enter Email" />

        <button className="add-btn">Save Settings</button>
      </div>
    </div>
  );
}
export default Settings;
