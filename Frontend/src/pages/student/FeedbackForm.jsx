import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axiosInstance from '../../config/axios';

const FeedbackForm = () => {
  const [questionCountError, setQuestionCountError] = useState('');
  const [questions, setQuestions] = useState([]);
  const [facultyList] = useState([
    {
      id: 1,
      name: 'Dr. Sarah Johnson',
      subject: 'Computer Science',
      department: 'CSE',
      designation: 'Professor'
    },
    {
      id: 2,
      name: 'Prof. Michael ',
      subject: 'Data Structures',
      department: 'CSE',
      designation: 'Associate Professor'
    },
    {
      id: 3,
      name: 'Dr. Emily Davis',
      subject: 'Database Management',
      department: 'CSE',
      designation: 'Assistant Professor'
    },
    {
      id: 4,
      name: 'Prof. Robert Wilson',
      subject: 'Machine Learning',
      department: 'CSE',
      designation: 'Professor'
    },
    {
      id: 5,
      name: 'Dr. Lisa Anderson',
      subject: 'Software Engineering',
      department: 'CSE',
      designation: 'Associate Professor'
    }
  ]);
  const [selectedFaculty, setSelectedFaculty] = useState('');
  const [selectedSubject, setSelectedSubject] = useState('');
  const [overallFeedback, setOverallFeedback] = useState('');
  const [responses, setResponses] = useState({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const navigate = useNavigate();

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);

      // Load feedback questions
      const questionsRes = await axiosInstance.get('/api/feedback/questions');

      const loadedQuestions = questionsRes.data.data.questions;
      setQuestions(loadedQuestions);

      // Check for question count match (backend expects all active questions)
      if (!loadedQuestions || loadedQuestions.length === 0) {
        setQuestionCountError('No feedback questions available. Please contact admin.');
      } else {
        setQuestionCountError('');
      }

      // Initialize responses object
      const initialResponses = {};
      loadedQuestions.forEach(question => {
        initialResponses[question.id] = {
          questionId: question.id,
          rating: 0,
          comments: ''
        };
      });
      setResponses(initialResponses);

    } catch (err) {
      console.error('Error loading data:', err);
      setError('Failed to load feedback form data. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleFacultyChange = (e) => {
    const facultyId = e.target.value;
    setSelectedFaculty(facultyId);
    setSelectedSubject(''); // Reset subject when faculty changes
  };

  const handleSubjectChange = (e) => {
    setSelectedSubject(e.target.value);
  };

  const handleRatingChange = (questionId, rating) => {
    setResponses(prev => ({
      ...prev,
      [questionId]: {
        ...prev[questionId],
        rating: parseInt(rating)
      }
    }));
  };

  const handleCommentsChange = (questionId, comments) => {
    setResponses(prev => ({
      ...prev,
      [questionId]: {
        ...prev[questionId],
        comments
      }
    }));
  };

  const validateForm = () => {
    if (!selectedFaculty) {
      setError('Please select a faculty member');
      return false;
    }

    if (!selectedSubject) {
      setError('Please select a subject');
      return false;
    }

    // Check if all questions have ratings
    for (const question of questions) {
      if (!responses[question.id] || responses[question.id].rating === 0) {
        setError(`Please provide a rating for question ${question.question_order}`);
        return false;
      }
    }

    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (questionCountError) {
      setError(questionCountError);
      return;
    }
    if (!validateForm()) {
      return;
    }

    setSubmitting(true);

    try {
      // Convert responses to array format expected by backend
      const responseArray = Object.values(responses).map(response => ({
        questionId: response.questionId,
        rating: response.rating,
        comments: response.comments || null
      }));

      await axiosInstance.post('/api/feedback/submit', {
        facultyId: parseInt(selectedFaculty),
        subjectId: parseInt(selectedSubject),
        responses: responseArray,
        overallFeedback: overallFeedback || null,
        academicYear: '2024-25'
      });

      setSuccess('Feedback submitted successfully! Thank you for your input.');
      
      // Redirect to dashboard after 2 seconds
      setTimeout(() => {
        navigate('/student/dashboard');
      }, 2000);

    } catch (err) {
      console.error('Error submitting feedback:', err);
      const message = err.response?.data?.message || 'Failed to submit feedback. Please try again.';
      setError(message);
    } finally {
      setSubmitting(false);
    }
  };

  const getRatingLabel = (rating) => {
    const labels = {
      1: 'Poor',
      2: 'Average',
      3: 'Good',
      4: 'Very Good',
      5: 'Excellent'
    };
    return labels[rating] || '';
  };

  const getSubjectsForFaculty = () => {
    if (!selectedFaculty) return [];

    const selectedFac = facultyList.find(f => f.id === parseInt(selectedFaculty));
    if (!selectedFac) return [];

    return [{
      id: selectedFac.id,
      name: selectedFac.subject,
      code: selectedFac.subject // Assuming subject as code for simplicity
    }];
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
        <p>Loading feedback form...</p>
      </div>
    );
  }

  return (
    <div className="container">
      <div className="page-header">
        <h1 className="page-title">Faculty Feedback Form</h1>
        <p className="page-subtitle">
          Your feedback is anonymous and helps improve the quality of education
        </p>
      </div>

      {error && (
        <div className="alert alert-error">
          {error}
        </div>
      )}

      {questionCountError && (
        <div className="alert alert-error">
          {questionCountError}
        </div>
      )}

      {success && (
        <div className="alert alert-success">
          {success}
        </div>
      )}

      <div className="card">
        <form onSubmit={handleSubmit}>
          {/* Faculty and Subject Selection */}
          <div className="card-header">
            <h2 className="card-title">Select Faculty and Subject</h2>
          </div>

          <div className="grid grid-2">
            <div className="form-group">
              <label htmlFor="faculty" className="form-label">
                Select Faculty *
              </label>
              <select
                id="faculty"
                className="form-select"
                value={selectedFaculty}
                onChange={handleFacultyChange}
                required
              >
                <option value="">Choose a faculty member</option>
                {facultyList.map(faculty => (
                  <option key={faculty.id} value={faculty.id}>
                    {faculty.name} - {faculty.subject} - {faculty.designation}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="subject" className="form-label">
                Select Subject *
              </label>
              <select
                id="subject"
                className="form-select"
                value={selectedSubject}
                onChange={handleSubjectChange}
                required
                disabled={!selectedFaculty}
              >
                <option value="">Choose a subject</option>
                {getSubjectsForFaculty().map(subject => (
                  <option key={subject.id} value={subject.id}>
                    {subject.code} - {subject.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Overall Feedback */}
          {selectedFaculty && selectedSubject && (
            <div className="form-group" style={{ marginTop: '2rem' }}>
              <label htmlFor="overallFeedback" className="form-label">
                Overall Feedback (Optional)
              </label>
              <textarea
                id="overallFeedback"
                className="form-control form-textarea"
                value={overallFeedback}
                onChange={(e) => setOverallFeedback(e.target.value)}
                placeholder="Write your overall feedback about the faculty here..."
                maxLength={1000}
                rows={5}
              />
              <small style={{ color: '#666' }}>
                {overallFeedback.length}/1000 characters
              </small>
            </div>
          )}

          {/* Feedback Questions */}
          {selectedFaculty && selectedSubject && (
            <>
              <div className="card-header" style={{ marginTop: '2rem' }}>
                <h2 className="card-title">Feedback Questions</h2>
                <p style={{ color: '#666', marginTop: '0.5rem' }}>
                  Please rate each aspect on a scale of 1-5, where 5 is Excellent and 1 is Poor
                </p>
              </div>

              {questions.map((question, index) => (
                <div key={question.id} className="feedback-question">
                  <div className="question-text">
                    <strong>Q{question.question_order}:</strong> {question.question_text}
                  </div>

                  <div className="rating-options">
                    {[1, 2, 3, 4, 5].map(rating => (
                      <div key={rating} className="rating-option">
                        <input
                          type="radio"
                          id={`q${question.id}_r${rating}`}
                          name={`question_${question.id}`}
                          value={rating}
                          checked={responses[question.id]?.rating === rating}
                          onChange={() => handleRatingChange(question.id, rating)}
                          required
                        />
                        <label htmlFor={`q${question.id}_r${rating}`}>
                          {rating} - {getRatingLabel(rating)}
                        </label>
                      </div>
                    ))}
                  </div>

                  <div className="form-group" style={{ marginTop: '1rem' }}>
                    <label htmlFor={`comments_${question.id}`} className="form-label">
                      Additional Comments (Optional)
                    </label>
                    <textarea
                      id={`comments_${question.id}`}
                      className="form-control form-textarea"
                      value={responses[question.id]?.comments || ''}
                      onChange={(e) => handleCommentsChange(question.id, e.target.value)}
                      placeholder="Share any specific feedback or suggestions..."
                      maxLength={500}
                      rows={3}
                    />
                    <small style={{ color: '#666' }}>
                      {responses[question.id]?.comments?.length || 0}/500 characters
                    </small>
                  </div>
                </div>
              ))}

              {/* Submit Button */}
              <div style={{ textAlign: 'center', marginTop: '2rem', paddingTop: '2rem', borderTop: '1px solid #eee' }}>
                <button
                  type="submit"
                  className="btn btn-primary btn-lg"
                  disabled={submitting}
                  style={{ minWidth: '200px' }}
                >
                  {submitting ? 'Submitting...' : 'Submit Feedback'}
                </button>
                
                <div style={{ marginTop: '1rem' }}>
                  <small style={{ color: '#666' }}>
                    Your feedback is completely anonymous and will help improve the quality of education.
                  </small>
                </div>
              </div>
            </>
          )}
        </form>
      </div>
    </div>
  );
};

export default FeedbackForm;
