import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({

    nome: {
        type: String,
        required: true
    },

    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true
    },

    password: {
        type: String,
        required: true
    },

    tipo: {
        type: String,
        enum: ['Aluno', 'Professor', 'Funcionário', 'Administrador', 'Direção', 'Presidência'],
        default: 'Aluno',
        required: true
    }

});

const User = mongoose.model('User', userSchema);

export default User;
