import React, { useState } from 'react';
import './Profile.css';

const Profile = ({ currentUser }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [profileData, setProfileData] = useState({
    name: currentUser?.name || '',
    email: currentUser?.email || '',
    phone: '+1 (555) 123-4567',
    address: '123 Main Street, City, State 12345',
    emergencyContact: {
      name: 'John Smith',
      relationship: 'Spouse',
      phone: '+1 (555) 987-6543'
    },
    department: currentUser?.department || '',
    position: currentUser?.position || '',
    employeeId: currentUser?.employeeId || '',
    joinDate: '2023-01-15',
    workSchedule: 'Monday - Friday, 9:00 AM - 5:00 PM',
    manager: 'Sarah Johnson',
    skills: ['JavaScript', 'React', 'Node.js', 'MongoDB'],
    certifications: ['AWS Certified Developer', 'Google Cloud Professional']
  });

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    if (name.includes('.')) {
      const [parent, child] = name.split('.');
      setProfileData(prev => ({
        ...prev,
        [parent]: {
          ...prev[parent],
          [child]: value
        }
      }));
    } else {
      setProfileData(prev => ({
        ...prev,
        [name]: value
      }));
    }
  };

  const handleSave = () => {
    // In a real app, this would save to backend
    alert('Profile updated successfully!');
    setIsEditing(false);
  };

  const handleCancel = () => {
    setProfileData({
      name: currentUser?.name || '',
      email: currentUser?.email || '',
      phone: '+1 (555) 123-4567',
      address: '123 Main Street, City, State 12345',
      emergencyContact: {
        name: 'John Smith',
        relationship: 'Spouse',
        phone: '+1 (555) 987-6543'
      },
      department: currentUser?.department || '',
      position: currentUser?.position || '',
      employeeId: currentUser?.employeeId || '',
      joinDate: '2023-01-15',
      workSchedule: 'Monday - Friday, 9:00 AM - 5:00 PM',
      manager: 'Sarah Johnson',
      skills: ['JavaScript', 'React', 'Node.js', 'MongoDB'],
      certifications: ['AWS Certified Developer', 'Google Cloud Professional']
    });
    setIsEditing(false);
  };

  return (
    <div className="profile">
      <div className="page-header">
        <h1 className="page-title">My Profile</h1>
        <p className="page-subtitle">Manage your personal information and preferences.</p>
      </div>

      <div className="profile-container">
        <div className="profile-header">
          <div className="profile-avatar">
            {profileData.name.charAt(0)}
          </div>
          <div className="profile-info">
            <h2>{profileData.name}</h2>
            <p className="employee-id">{profileData.employeeId}</p>
            <p className="position">{profileData.position} • {profileData.department}</p>
          </div>
          <button 
            className={`btn ${isEditing ? 'btn-danger' : 'btn-primary'}`}
            onClick={() => isEditing ? handleCancel() : setIsEditing(true)}
          >
            {isEditing ? 'Cancel' : 'Edit Profile'}
          </button>
        </div>

        <div className="profile-sections">
          <div className="profile-section">
            <h3>Personal Information</h3>
            <div className="form-grid">
              <div className="form-group">
                <label>Full Name</label>
                <input
                  type="text"
                  name="name"
                  value={profileData.name}
                  onChange={handleInputChange}
                  disabled={!isEditing}
                />
              </div>
              <div className="form-group">
                <label>Email</label>
                <input
                  type="email"
                  name="email"
                  value={profileData.email}
                  onChange={handleInputChange}
                  disabled={!isEditing}
                />
              </div>
              <div className="form-group">
                <label>Phone</label>
                <input
                  type="tel"
                  name="phone"
                  value={profileData.phone}
                  onChange={handleInputChange}
                  disabled={!isEditing}
                />
              </div>
              <div className="form-group">
                <label>Address</label>
                <textarea
                  name="address"
                  value={profileData.address}
                  onChange={handleInputChange}
                  disabled={!isEditing}
                  rows="3"
                />
              </div>
            </div>
          </div>

          <div className="profile-section">
            <h3>Emergency Contact</h3>
            <div className="form-grid">
              <div className="form-group">
                <label>Contact Name</label>
                <input
                  type="text"
                  name="emergencyContact.name"
                  value={profileData.emergencyContact.name}
                  onChange={handleInputChange}
                  disabled={!isEditing}
                />
              </div>
              <div className="form-group">
                <label>Relationship</label>
                <input
                  type="text"
                  name="emergencyContact.relationship"
                  value={profileData.emergencyContact.relationship}
                  onChange={handleInputChange}
                  disabled={!isEditing}
                />
              </div>
              <div className="form-group">
                <label>Contact Phone</label>
                <input
                  type="tel"
                  name="emergencyContact.phone"
                  value={profileData.emergencyContact.phone}
                  onChange={handleInputChange}
                  disabled={!isEditing}
                />
              </div>
            </div>
          </div>

          <div className="profile-section">
            <h3>Work Information</h3>
            <div className="form-grid">
              <div className="form-group">
                <label>Employee ID</label>
                <input
                  type="text"
                  name="employeeId"
                  value={profileData.employeeId}
                  disabled
                />
              </div>
              <div className="form-group">
                <label>Department</label>
                <input
                  type="text"
                  name="department"
                  value={profileData.department}
                  disabled
                />
              </div>
              <div className="form-group">
                <label>Position</label>
                <input
                  type="text"
                  name="position"
                  value={profileData.position}
                  disabled
                />
              </div>
              <div className="form-group">
                <label>Join Date</label>
                <input
                  type="date"
                  name="joinDate"
                  value={profileData.joinDate}
                  disabled
                />
              </div>
              <div className="form-group">
                <label>Work Schedule</label>
                <input
                  type="text"
                  name="workSchedule"
                  value={profileData.workSchedule}
                  onChange={handleInputChange}
                  disabled={!isEditing}
                />
              </div>
              <div className="form-group">
                <label>Manager</label>
                <input
                  type="text"
                  name="manager"
                  value={profileData.manager}
                  disabled
                />
              </div>
            </div>
          </div>

          <div className="profile-section">
            <h3>Skills & Certifications</h3>
            <div className="skills-section">
              <div className="skills-list">
                <h4>Skills</h4>
                <div className="tags">
                  {profileData.skills.map((skill, index) => (
                    <span key={index} className="tag">{skill}</span>
                  ))}
                </div>
              </div>
              <div className="certifications-list">
                <h4>Certifications</h4>
                <div className="tags">
                  {profileData.certifications.map((cert, index) => (
                    <span key={index} className="tag certification">{cert}</span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {isEditing && (
          <div className="profile-actions">
            <button className="btn" onClick={handleCancel}>
              Cancel
            </button>
            <button className="btn btn-primary" onClick={handleSave}>
              Save Changes
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default Profile; 