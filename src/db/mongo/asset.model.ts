import { Schema, model } from 'mongoose';

const AssetSchema = new Schema(
  {
    _id: { type: String }, // = canonical asset id (uuid)
    tenant_id: { type: String, required: true },
    name: { type: String, required: true },
    type: { type: String, required: true },
    status: { type: String, required: true },
    lat: Number,
    lng: Number,
    installed_at: String,
  },
  { strict: false, versionKey: false, _id: false }
);

// tenant_id-prefixed: isolation + backs list filter and report aggregation.
AssetSchema.index({ tenant_id: 1, type: 1, status: 1 });
AssetSchema.index({ tenant_id: 1, installed_at: -1 });

export const Asset = model('Asset', AssetSchema, 'assets');
