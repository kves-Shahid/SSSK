import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { updateProfileSocials } from '../services/profileService';

const Profile = () => {
  const [userData, setUserData] = useState({
    email: '',
    role: '',
    name: '',
    profile: null,
    courses: [],
    progress: null,
    socials: {}
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [editingSocials, setEditingSocials] = useState(false);
  const [socialLinks, setSocialLinks] = useState({
    facebook: '',
    twitter: '',
    linkedin: '',
    youtube: ''
  });

  const navigate = useNavigate();

  // Fetch user info from localStorage directly instead of mock values or API call
  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      navigate('/login');
      return;
    }

    const email = localStorage.getItem('userEmail') || '';
    const role = localStorage.getItem('userRole') || '';
    const name = email.split('@')[0]; // Default name is the part before '@' in email

    setUserData(prevData => ({
      ...prevData,
      email,
      role,
      name
    }));

    setLoading(false);
  }, [navigate]);

  const handleSocialsUpdate = async () => {
    try {
      await updateProfileSocials(userData.role, socialLinks);
      setUserData(prev => ({
        ...prev,
        profile: {
          ...prev.profile,
          social_links: socialLinks
        }
      }));
      setEditingSocials(false);
      alert('Social links updated successfully!');
    } catch (err) {
      setError('Failed to update social links. Please try again.');
      console.error('Error updating social links:', err);
    }
  };

  const handleSocialLinkChange = (platform, value) => {
    setSocialLinks(prev => ({
      ...prev,
      [platform]: value
    }));
  };

  if (loading) {
    return (
      <div className="container">
        <div className="row justify-content-center">
          <div className="col-md-6 text-center">
            <div className="spinner-border text-primary" role="status">
              <span className="visually-hidden">Loading...</span>
            </div>
            <p className="mt-2">Loading profile data...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container">
      <div className="row justify-content-center">
        <div className="col-md-8">
          <h2 className="my-4">My Profile</h2>
          
          {error && (
            <div className="alert alert-warning" role="alert">
              {error}
              <br />
              <small>Showing basic profile information only.</small>
            </div>
          )}
          
          <div className="card mb-4">
            <div className="card-body">
              <div className="text-center mb-4">
                <i className="bi bi-person-circle" style={{ fontSize: '4rem' }}></i>
                <h4 className="mt-2">{userData.name}</h4>
              </div>
              
              <div className="row">
                <div className="col-md-6">
                  <div className="mb-3">
                    <label className="form-label fw-bold">Email</label>
                    <p>{userData.email}</p>
                  </div>
                </div>
                <div className="col-md-6">
                  <div className="mb-3">
                    <label className="form-label fw-bold">Role</label>
                    <p className="text-capitalize">{userData.role}</p>
                  </div>
                </div>
              </div>

              <div className="mb-3">
                <label className="form-label fw-bold">Account Status</label>
                <p className="text-success">Active</p>
              </div>
            </div>
          </div>

          {/* Edit Social Links Section */}
          {userData.role === 'instructor' && (
            <div className="card mb-4">
              <div className="card-header d-flex justify-content-between align-items-center">
                <h5 className="mb-0">Social Links</h5>
                <button 
                  className="btn btn-sm btn-outline-primary"
                  onClick={() => setEditingSocials(!editingSocials)}
                >
                  {editingSocials ? 'Cancel' : 'Edit'}
                </button>
              </div>
              <div className="card-body">
                {editingSocials ? (
                  <div className="row">
                    <div className="col-md-6">
                      <div className="mb-3">
                        <label className="form-label">Facebook</label>
                        <input
                          type="url"
                          className="form-control"
                          value={socialLinks.facebook || ''}
                          onChange={(e) => handleSocialLinkChange('facebook', e.target.value)}
                          placeholder="https://facebook.com/username"
                        />
                      </div>
                      <div className="mb-3">
                        <label className="form-label">Twitter</label>
                        <input
                          type="url"
                          className="form-control"
                          value={socialLinks.twitter || ''}
                          onChange={(e) => handleSocialLinkChange('twitter', e.target.value)}
                          placeholder="https://twitter.com/username"
                        />
                      </div>
                    </div>
                    <div className="col-md-6">
                      <div className="mb-3">
                        <label className="form-label">LinkedIn</label>
                        <input
                          type="url"
                          className="form-control"
                          value={socialLinks.linkedin || ''}
                          onChange={(e) => handleSocialLinkChange('linkedin', e.target.value)}
                          placeholder="https://linkedin.com/in/username"
                        />
                      </div>
                      <div className="mb-3">
                        <label className="form-label">YouTube</label>
                        <input
                          type="url"
                          className="form-control"
                          value={socialLinks.youtube || ''}
                          onChange={(e) => handleSocialLinkChange('youtube', e.target.value)}
                          placeholder="https://youtube.com/username"
                        />
                      </div>
                    </div>
                    <div className="col-12">
                      <button 
                        className="btn btn-primary"
                        onClick={handleSocialsUpdate}
                      >
                        Save Changes
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="row">
                    {socialLinks.facebook && (
                      <div className="col-md-6 mb-2">
                        <strong>Facebook:</strong> 
                        <a href={socialLinks.facebook} target="_blank" rel="noopener noreferrer" className="ms-2">
                          {socialLinks.facebook}
                        </a>
                      </div>
                    )}
                    {socialLinks.twitter && (
                      <div className="col-md-6 mb-2">
                        <strong>Twitter:</strong> 
                        <a href={socialLinks.twitter} target="_blank" rel="noopener noreferrer" className="ms-2">
                          {socialLinks.twitter}
                        </a>
                      </div>
                    )}
                    {socialLinks.linkedin && (
                      <div className="col-md-6 mb-2">
                        <strong>LinkedIn:</strong> 
                        <a href={socialLinks.linkedin} target="_blank" rel="noopener noreferrer" className="ms-2">
                          {socialLinks.linkedin}
                        </a>
                      </div>
                    )}
                    {socialLinks.youtube && (
                      <div className="col-md-6 mb-2">
                        <strong>YouTube:</strong> 
                        <a href={socialLinks.youtube} target="_blank" rel="noopener noreferrer" className="ms-2">
                          {socialLinks.youtube}
                        </a>
                      </div>
                    )}
                    {!socialLinks.facebook && !socialLinks.twitter && 
                     !socialLinks.linkedin && !socialLinks.youtube && (
                      <p className="text-muted">No social links added yet.</p>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Example courses list, replace with actual data */}
          <div className="card mb-4">
            <div className="card-header">
              <h5 className="mb-0">
                {userData.role === 'instructor' ? 'My Courses' : 'Enrolled Courses'} 
                <span className="badge bg-primary ms-2">{userData.courses?.length || 0}</span>
              </h5>
            </div>
            <div className="card-body">
              {userData.courses && userData.courses.length > 0 ? (
                <div className="list-group">
                  {userData.courses.slice(0, 5).map(course => (
                    <div key={course.course_id || course.id} className="list-group-item">
                      <h6 className="mb-1">{course.title}</h6>
                      <small className="text-muted">
                        Status: <span className="text-capitalize">{course.status || 'active'}</span>
                      </small>
                    </div>
                  ))}
                  {userData.courses.length > 5 && (
                    <div className="list-group-item text-center">
                      <small className="text-muted">
                        +{userData.courses.length - 5} more courses
                      </small>
                    </div>
                  )}
                </div>
              ) : (
                <p className="text-muted">You haven't enrolled in any courses yet.</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
