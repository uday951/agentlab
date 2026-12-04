import mongoose, { Schema } from 'mongoose';

/** Scenario Lab run — stored as one document (config, personas, transcript, events, summary). */
const ArenaRunSchema = new Schema(
  {
    runId: { type: String, required: true, unique: true, index: true },
    status: { type: String, index: true },
    agentName: String,
    domainName: String,
    overall: Number,
    data: { type: Schema.Types.Mixed, required: true },
  },
  { timestamps: true, minimize: false }
);

export const ArenaRunModel = mongoose.models.ArenaRun || mongoose.model('ArenaRun', ArenaRunSchema);
