import mongoose, { Schema, model, models, Model, Document } from 'mongoose';

export interface IAdmin extends Document {
    name: string;
    email: string;
    password: string;
    location: string;
    profilePhoto?: string;
    youtubeChannel?: {
        id?: string;
        title?: string;
        thumbnail?: string;
    };
}

const adminSchema = new Schema<IAdmin>({
    name: { type: String, required: true },
    email: { type: String, unique: true, required: true },
    password: { type: String, required: true }, // hashed password for admin
    location: { type: String, required: true },
    profilePhoto: { type: String }, // latest profile photo URL/path
    youtubeChannel: {
        id: String,
        title: String,
        thumbnail: String,
    },
});

const Admin: Model<IAdmin> = models.Admin || model<IAdmin>('Admin', adminSchema);

export default Admin;
