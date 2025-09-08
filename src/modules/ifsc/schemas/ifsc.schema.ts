import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type IfscDocument = Ifsc & Document;

@Schema({ timestamps: true })
export class Ifsc {
  @Prop({ required: true, unique: true, index: true })
  ifsc: string;

  @Prop({ required: true })
  bank: string;

  @Prop({ required: true })
  branch: string;

  @Prop({ required: true })
  address: string;

  @Prop({ required: false, default: '' })
  contact: string;

  @Prop({ required: true })
  city: string;

  @Prop({ required: true })
  rtgs: boolean;

  @Prop({ required: true })
  neft: boolean;

  @Prop({ required: true })
  imps: boolean;

  @Prop({ required: true })
  upi: boolean;

  @Prop({ required: false, default: '' })
  micr: string;

  @Prop({ required: true })
  state: string;

  @Prop({ required: true })
  district: string;

  @Prop({ required: true, default: Date.now })
  lastUpdated: Date;

  @Prop({ required: true, default: 'razorpay' })
  source: string;
}

export const IfscSchema = SchemaFactory.createForClass(Ifsc);

IfscSchema.index({ ifsc: 1 });
IfscSchema.index({ lastUpdated: 1 });
IfscSchema.index({ bank: 1 });
IfscSchema.index({ city: 1 });
IfscSchema.index({ state: 1 });