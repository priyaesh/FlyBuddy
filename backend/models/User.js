const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      required: true,
      minlength: 6,
    },
    phone: {
      type: String,
      required: true,
    },
    userType: {
      type: String,
      enum: ['traveler', 'companion'],
      required: true,
    },
    profile: {
      dateOfBirth: Date,
      languages: [String],
      experience: String,
      bio: String,
      ticketStatus: {
        type: String,
        enum: ['booked', 'not_booked'],
        default: null,
      },
      rating: {
        type: Number,
        default: 0,
        min: 0,
        max: 5,
      },
      reviews: [
        {
          userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
          },
          rating: Number,
          comment: String,
          createdAt: {
            type: Date,
            default: Date.now,
          },
        },
      ],
      verified: {
        type: Boolean,
        default: false,
      },
      verification: {
        status: {
          type: String,
          enum: ['pending', 'approved', 'rejected', 'not_submitted'],
          default: 'not_submitted',
        },
        documents: {
          idDocument: {
            type: String, // URL or path to ID document
          },
          idDocumentType: {
            type: String,
            enum: ['passport', 'drivers_license', 'national_id', 'other'],
          },
          photo: {
            type: String, // URL or path to profile photo
          },
          addressProof: {
            type: String, // URL or path to address proof
          },
          backgroundCheck: {
            type: String, // URL or path to background check document
          },
        },
        submittedAt: {
          type: Date,
        },
        reviewedAt: {
          type: Date,
        },
        reviewedBy: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'User',
        },
        rejectionReason: {
          type: String,
        },
      },
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

// Set default profile values for new documents
userSchema.pre('save', function (next) {
  if (this.isNew) {
    if (!this.profile) {
      this.profile = {};
    }
    if (this.profile.verified === undefined) {
      this.profile.verified = false;
    }
    if (!this.profile.verification) {
      this.profile.verification = {};
    }
    if (!this.profile.verification.status) {
      this.profile.verification.status = 'not_submitted';
    }
  }
  next();
});

// Hash password before saving
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 10);
  next();
});

// Compare password method
userSchema.methods.comparePassword = async function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

// Remove password from JSON output
userSchema.methods.toJSON = function () {
  const user = this.toObject();
  delete user.password;
  return user;
};

module.exports = mongoose.model('User', userSchema);

