const express = require('express');
const User = require('../models/User');
const auth = require('../middleware/auth');

const router = express.Router();

// @route   POST /api/verification/submit
// @desc    Submit verification documents
// @access  Private
router.post('/submit', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const { documents } = req.body;

    // Validate required documents
    if (!documents.idDocument || !documents.photo) {
      return res.status(400).json({ 
        message: 'ID document and photo are required' 
      });
    }

    // Ensure profile exists
    if (!user.profile) {
      user.profile = {};
    }

    // Ensure verification object exists
    if (!user.profile.verification) {
      user.profile.verification = {};
    }

    // Update verification documents
    user.profile.verification.status = 'pending';
    user.profile.verification.submittedAt = new Date();
    
    // Update documents
    if (!user.profile.verification.documents) {
      user.profile.verification.documents = {};
    }
    
    // Merge new documents with existing ones
    user.profile.verification.documents = {
      ...user.profile.verification.documents,
      ...documents,
    };

    // Mark profile as modified to ensure Mongoose saves nested changes
    user.markModified('profile');
    user.markModified('profile.verification');
    user.markModified('profile.verification.documents');

    await user.save();
    
    console.log('Verification documents saved:', {
      idDocument: user.profile.verification.documents.idDocument,
      idDocumentType: user.profile.verification.documents.idDocumentType,
      photo: user.profile.verification.documents.photo,
      status: user.profile.verification.status
    });

    res.json({ 
      message: 'Verification documents submitted successfully',
      verification: user.profile.verification 
    });
  } catch (error) {
    console.error('Submit verification error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/verification/status
// @desc    Get verification status for current user
// @access  Private
router.get('/status', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('profile.verification');

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json({ verification: user.profile.verification });
  } catch (error) {
    console.error('Get verification status error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT /api/verification/approve/:userId
// @desc    Approve user verification (admin function)
// @access  Private
router.put('/approve/:userId', auth, async (req, res) => {
  try {
    // In production, add admin check here
    // For now, any authenticated user can approve (you should add admin role check)
    
    const user = await User.findById(req.params.userId);

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (user.profile.verification.status !== 'pending') {
      return res.status(400).json({ 
        message: 'User verification is not in pending status' 
      });
    }

    user.profile.verification.status = 'approved';
    user.profile.verified = true;
    user.profile.verification.reviewedAt = new Date();
    user.profile.verification.reviewedBy = req.user._id;

    await user.save();

    res.json({ 
      message: 'User verification approved successfully',
      verification: user.profile.verification 
    });
  } catch (error) {
    console.error('Approve verification error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT /api/verification/reject/:userId
// @desc    Reject user verification (admin function)
// @access  Private
router.put('/reject/:userId', auth, async (req, res) => {
  try {
    // In production, add admin check here
    const { reason } = req.body;

    const user = await User.findById(req.params.userId);

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (user.profile.verification.status !== 'pending') {
      return res.status(400).json({ 
        message: 'User verification is not in pending status' 
      });
    }

    user.profile.verification.status = 'rejected';
    user.profile.verified = false;
    user.profile.verification.reviewedAt = new Date();
    user.profile.verification.reviewedBy = req.user._id;
    user.profile.verification.rejectionReason = reason || 'Documents did not meet requirements';

    await user.save();

    res.json({ 
      message: 'User verification rejected',
      verification: user.profile.verification 
    });
  } catch (error) {
    console.error('Reject verification error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/verification/pending
// @desc    Get all pending verifications (admin function)
// @access  Private
router.get('/pending', auth, async (req, res) => {
  try {
    // In production, add admin check here
    const users = await User.find({
      'profile.verification.status': 'pending'
    }).select('name email userType profile.verification createdAt');

    res.json({ pendingVerifications: users });
  } catch (error) {
    console.error('Get pending verifications error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;


