import React, { useState } from "react";

function AddComplaintModal() {
  const [data, setData] = useState({
    username: localStorage.getItem("citizen_username") || "",
    uid: localStorage.getItem("uid") || "",
    category: "",
    location: "",
    description: "",
  });

  const [images, setImages] = useState([]);
  const [imagePreviews, setImagePreviews] = useState([]);
  const [uploading, setUploading] = useState(false);

  const addData = (e) => {
    const { name, value } = e.target;
    setData((prev) => ({ ...prev, [name]: value }));
  };

  // Handle image file selection
  const handleImageChange = (e) => {
    const files = Array.from(e.target.files);
    
    // Validate file types and sizes
    const validFiles = files.filter(file => {
      const isValidType = file.type.startsWith('image/');
      const isValidSize = file.size <= 5 * 1024 * 1024; // 5MB limit
      
      if (!isValidType) {
        alert(`❌ ${file.name} is not a valid image file.`);
        return false;
      }
      if (!isValidSize) {
        alert(`❌ ${file.name} is too large. Maximum size is 5MB.`);
        return false;
      }
      return true;
    });

    // Limit to 3 images maximum
    if (images.length + validFiles.length > 3) {
      alert("❌ Maximum 3 images allowed.");
      return;
    }

    setImages(prev => [...prev, ...validFiles]);

    // Create previews
    validFiles.forEach(file => {
      const reader = new FileReader();
      reader.onload = (e) => {
        setImagePreviews(prev => [...prev, { file, preview: e.target.result }]);
      };
      reader.readAsDataURL(file);
    });
  };

  // Remove image
  const removeImage = (index) => {
    setImages(prev => prev.filter((_, i) => i !== index));
    setImagePreviews(prev => prev.filter((_, i) => i !== index));
  };

  async function sendData(e) {
    e.preventDefault();
    setUploading(true);

    // Validate form data

    // Validate form data
    if (!data.username || !data.uid || !data.category || !data.location || !data.description) {
      alert("❌ Please fill in all required fields!");
      setUploading(false);
      return;
    }

    try {
      // Use FormData for image upload
      const formData = new FormData();
      
      // Add complaint data
      formData.append('username', data.username);
      formData.append('uid', data.uid);
      formData.append('category', data.category);
      formData.append('location', data.location);
      formData.append('description', data.description);
      formData.append('departmentOfficer', 'officer');
      formData.append('status', 'Submitted');

      // Add images
      images.forEach((image, index) => {
        formData.append(`images`, image);
      });

      // Submit form data

      const res = await fetch("http://localhost:8000/complaints", {
        method: "POST",
        body: formData, // No Content-Type header needed for FormData
      });

      if (res.ok) {
        alert("✅ Complaint submitted successfully!");
        // Reset form
        setData({
          username: localStorage.getItem("citizen_username") || "",
          uid: localStorage.getItem("uid") || "",
          category: "",
          location: "",
          description: "",
        });
        setImages([]);
        setImagePreviews([]);
        // Reset file input
        const fileInput = document.querySelector('input[type="file"]');
        if (fileInput) fileInput.value = '';
      } else {
        alert(`❌ Failed to submit complaint. Please try again.`);
      }
    } catch (err) {
      console.error("Error:", err);
      alert("❌ Server error. Try again later.");
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="flex justify-center items-center min-h-screen bg-slate-100 p-6">
      <div className="relative transform overflow-hidden rounded-xl bg-white text-left shadow-xl transition-all sm:my-8 sm:w-full sm:max-w-lg border border-gray-200">
        <form
          onSubmit={sendData}
          className="mx-auto max-w-3xl bg-white shadow p-8 text-gray-700"
        >
          <h2 className="w-full my-3 text-3xl font-bold leading-tight text-center text-indigo-600">
            Submit Citizen Grievance
          </h2>
          
          {/* Debug info */}
          {(!data.username || !data.uid) && (
            <div className="mb-4 p-3 bg-yellow-100 border border-yellow-400 rounded text-yellow-700 text-sm">
              ⚠️ Warning: User data not loaded. Please make sure you're logged in.
            </div>
          )}
          
          {/* Debug buttons */}
          <div className="mb-4 space-y-2">
            <button
              type="button"
              onClick={async () => {
                try {
                  const res = await fetch("http://localhost:8000/test");
                  const data = await res.json();
                  alert(`✅ Server is running! ${data.message}`);
                } catch (err) {
                  alert(`❌ Server not running: ${err.message}`);
                }
              }}
              className="w-full bg-gray-500 hover:bg-gray-600 text-white py-1 px-3 rounded text-sm"
            >
              Test Server Connection
            </button>
            
            <button
              type="button"
              onClick={() => {
                const username = localStorage.getItem("citizen_username");
                const uid = localStorage.getItem("uid");
                alert(`Username: ${username || 'NOT FOUND'}\nUID: ${uid || 'NOT FOUND'}`);
              }}
              className="w-full bg-blue-500 hover:bg-blue-600 text-white py-1 px-3 rounded text-sm"
            >
              Check localStorage Data
            </button>
            
            <button
              type="button"
              onClick={async () => {
                try {
                  const res = await fetch("http://localhost:8000/test-uploads");
                  const data = await res.json();
                  alert(`Uploads Directory: ${data.message}\nFiles: ${data.files ? data.files.join(', ') : 'None'}`);
                } catch (err) {
                  alert(`Error checking uploads: ${err.message}`);
                }
              }}
              className="w-full bg-purple-500 hover:bg-purple-600 text-white py-1 px-3 rounded text-sm"
            >
              Check Uploads Directory
            </button>
          </div>

          {/* Username */}
          <div className="mb-4">
            <label className="block text-sm font-semibold mb-1">
              Your Username
            </label>
            <input
              name="username"
              type="text"
              value={data.username}
              readOnly
              className="tracking-wide py-2 px-4 block w-full bg-gray-100 border border-gray-300 rounded text-gray-600"
            />
          </div>

          {/* Citizen ID */}
          <div className="mb-4">
            <label className="block text-sm font-semibold mb-1">
              Citizen ID / UID
            </label>
            <input
              name="uid"
              type="text"
              value={data.uid}
              readOnly
              className="tracking-wide py-2 px-4 block w-full bg-gray-100 border border-gray-300 rounded text-gray-600"
            />
          </div>

          {/* Category */}
          <div className="mb-4">
            <label className="block text-sm font-semibold mb-1">
              Grievance Category
            </label>
            <select
              name="category"
              value={data.category}
              onChange={addData}
              required
              className="block w-full appearance-none bg-gray-50 border border-gray-300 hover:border-indigo-500 px-4 py-3 pr-8 rounded leading-tight focus:outline-none focus:shadow-outline"
            >
              <option value="">Select category</option>
              <option>Roads & Streetlights</option>
              <option>Water Supply</option>
              <option>Garbage / Sanitation</option>
              <option>Electricity</option>
              <option>Health / Safety</option>
              <option>Others</option>
            </select>
          </div>

          {/* Location */}
          <div className="mb-4">
            <label className="block text-sm font-semibold mb-1">
              Location / Area
            </label>
            <input
              name="location"
              type="text"
              placeholder="e.g., Ward 12, JP Nagar"
              value={data.location}
              onChange={addData}
              required
              className="tracking-wide py-2 px-4 block w-full bg-gray-50 border border-gray-300 rounded focus:outline-none focus:bg-white focus:border-indigo-500"
            />
          </div>

          {/* Description */}
          <div className="mb-6">
            <label className="block text-sm font-semibold mb-1">
              Describe Your Issue
            </label>
            <textarea
              name="description"
              placeholder="Write your complaint in detail..."
              value={data.description}
              onChange={addData}
              required
              rows="4"
              className="tracking-wide py-2 px-4 block w-full bg-gray-50 border border-gray-300 rounded focus:outline-none focus:bg-white focus:border-indigo-500"
            />
          </div>

          {/* Image Upload */}
          <div className="mb-6">
            <label className="block text-sm font-semibold mb-2">
              Upload Images (Optional)
            </label>
            <div className="space-y-4">
              {/* File Input */}
              <div className="relative">
                <input
                  type="file"
                  multiple
                  accept="image/*"
                  onChange={handleImageChange}
                  className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100"
                />
                <p className="text-xs text-gray-500 mt-1">
                  📸 Maximum 3 images, 5MB each. Supported formats: JPG, PNG, GIF
                </p>
              </div>

              {/* Image Previews */}
              {imagePreviews.length > 0 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {imagePreviews.map((item, index) => (
                    <div key={index} className="relative group">
                      <img
                        src={item.preview}
                        alt={`Preview ${index + 1}`}
                        className="w-full h-32 object-cover rounded-lg border border-gray-200"
                      />
                      <button
                        type="button"
                        onClick={() => removeImage(index)}
                        className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs hover:bg-red-600 transition-colors"
                      >
                        ×
                      </button>
                      <div className="absolute bottom-0 left-0 right-0 bg-black bg-opacity-50 text-white text-xs p-1 rounded-b-lg">
                        {item.file.name}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Submit Buttons */}
          <div className="space-y-3">
            <button
              type="submit"
              disabled={uploading}
              className={`w-full font-bold py-2 px-4 rounded-lg transition-all flex items-center justify-center gap-2 ${
                uploading 
                  ? 'bg-gray-400 cursor-not-allowed' 
                  : 'bg-indigo-500 hover:bg-indigo-600'
              } text-white`}
            >
              {uploading ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                  Uploading...
                </>
              ) : (
                'Submit Complaint (with images)'
              )}
            </button>
            
            <button
              type="button"
              onClick={async () => {
                if (!data.username || !data.uid || !data.category || !data.location || !data.description) {
                  alert("❌ Please fill in all required fields!");
                  return;
                }
                
                setUploading(true);
                try {
                  const res = await fetch("http://localhost:8000/complaints-simple", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                      username: data.username,
                      uid: data.uid,
                      category: data.category,
                      location: data.location,
                      description: data.description,
                      departmentOfficer: 'officer',
                      status: 'Submitted'
                    }),
                  });
                  
                  if (res.ok) {
                    alert("✅ Simple complaint submitted!");
                    // Reset form
                    setData({
                      username: localStorage.getItem("citizen_username") || "",
                      uid: localStorage.getItem("uid") || "",
                      category: "",
                      location: "",
                      description: "",
                    });
                  } else {
                    alert("❌ Simple complaint failed!");
                  }
                } catch (err) {
                  alert("❌ Simple complaint error!");
                } finally {
                  setUploading(false);
                }
              }}
              disabled={uploading}
              className="w-full bg-green-500 hover:bg-green-600 text-white font-bold py-2 px-4 rounded-lg transition-all"
            >
              Test Simple Submission (no images)
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default AddComplaintModal;
