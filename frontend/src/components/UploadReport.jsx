import React, { useState } from "react";

function UploadReport({ onFileUpload }) {
  const [fileName, setFileName] = useState("");

  const handleChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setFileName(file.name);
      onFileUpload(file);
    }
  };

  return (
    <div className="mb-3">
      <label className="form-label fw-semibold">Upload Your Medical Report</label>
      <input
        type="file"
        accept=".pdf,.jpg,.jpeg,.png"
        className="form-control"
        onChange={handleChange}
      />
      {fileName && (
        <small className="text-success mt-1 d-block">Selected File: {fileName}</small>
      )}
    </div>
  );
}

export default UploadReport;