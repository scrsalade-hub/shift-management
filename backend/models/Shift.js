import mongoose from 'mongoose';

const shiftSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  startTime: {
    type: Date,
    required: true
  },
  endTime: {
    type: Date,
    default: null
  },
  durationHours: {
    type: Number,
    default: 0
  },
  hourlyRate: {
    type: Number,
    required: true,
    min: [0, 'Hourly rate cannot be negative']
  },
  totalEarnings: {
    type: Number,
    default: 0
  },
  status: {
    type: String,
    enum: ['paid', 'unpaid'],
    default: 'unpaid'
  },
  isEdited: {
    type: Boolean,
    default: false
  },
  paymentDate: {
    type: Date,
    default: null
  },
  notes: {
    type: String,
    default: '',
    maxlength: [500, 'Notes cannot exceed 500 characters']
  }
}, {
  timestamps: true
});

shiftSchema.pre('save', function(next) {
  if (this.endTime && this.startTime) {
    const diffMs = this.endTime - this.startTime;
    const diffHours = diffMs / (1000 * 60 * 60);
    this.durationHours = parseFloat(diffHours.toFixed(2));
    this.totalEarnings = parseFloat((this.durationHours * this.hourlyRate).toFixed(2));
  }
  next();
});

const Shift = mongoose.model('Shift', shiftSchema);
export default Shift;
