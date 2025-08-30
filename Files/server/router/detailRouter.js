import express from 'express'
import Detail from '../model/detailmodel.js'
const router = express.Router();
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import mongoose from 'mongoose';

// Set up multer storage

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, './uploads')
  },
  filename: function (req, file, cb) {
    cb(null, Date.now() + '-' + file.originalname)
  }
});
const upload = multer({ storage: storage });

// Upload Route
router.post('/detail', async (req, res) => {
    const { 
        walletAddress,
        name,
        dateOfBirth,
        gender,
        bg,
        homeAddress,
        email,
        hhNumber,
        password
    } = req.body;
   console.log(req);
    try {
        const newDetail = new Detail({
            walletAddress:walletAddress,
            name:name,
            dateOfBirth:dateOfBirth,
            gender:gender,
            bg:bg,
            homeAddress:homeAddress,
            email:email,
            hhNumber:hhNumber,
            password:password,
            files:[]
        });
console.log(newDetail);
        await newDetail.save();
        
        console.log('Data saved successfully'); 
        res.status(201).json({ 
            message: 'Data saved successfully', 
            data: newDetail
        });
    } catch (error) {
        console.error('Save Error:', error);
        res.status(500).json({ error: 'Internal Server Error' });
    }
});

// Add file to existing record using hhNumber
router.post('/detail/:hhNumber', upload.single('file'), async (req, res) => {
    try {
        const { hhNumber } = req.params;
        const file = req.file;
        
        if (!file) {
            return res.status(400).json({ error: 'No file uploaded' });
        }

        const detail = await Detail.findOne({ hhNumber });
        if (!detail) {
            return res.status(404).json({ error: 'Detail not found' });
        }

        detail.files.push(file.originalname);
        await detail.save();

        res.status(200).json({ 
            message: 'File added successfully', 
            filename: file.originalname,
            data: detail
        });
    } catch (error) {
        console.error('File Upload Error:', error);
        res.status(500).json({ error: 'Internal Server Error' });
    }
});

// Get detail by walletAddress
router.get('/detail/:walletAddress', async (req, res) => {
  try {
    const detail = await Detail.findOne({ walletAddress: req.params.walletAddress });
    if (!detail) {
      return res.status(404).json({ message: 'Detail not found' });
    }
    res.status(200).json(detail);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

router.get('/users', async (req, res) => {
    try {
        const users = await Detail.find();
        res.status(200).json({
            data: users
        });
    } catch (error) {
        console.error('Server error:', error);
        res.status(500).json({ 
            error: 'Internal Server Error' 
        });
    }
});

router.post('/get_detail', async (req, res) => {
    let {hhNumber} = req.body;
    console.log(hhNumber);
    try {
        const detail = await Detail.findOne({ hhNumber });
        res.status(200).json({
            data: detail
        });
        console.log(detail);
    } catch (error) {
        console.error('Server error:', error);
        res.status(500).json({ 
            error: 'Internal Server Error' 
        });
    }
})

router.get('/get_detail_Doctor', async (req, res) => {
    try {
        const detail = await Detail.find();
        res.status(200).json({
            data: detail
        });
        console.log(detail);
    } catch (error) {
        console.error('Server error:', error);
        res.status(500).json({ 
            error: 'Internal Server Error' 
        });
    }
})
// Delete file by filename
router.delete('/detailfile/:file_name', async (req, res) => {
    try { 
        const { file_name } = req.params;
        
        if (!file_name) {
            return res.status(400).json({ error: 'File name is required' });
        }
        
        const imagePath = path.join(process.cwd(), 'uploads',file_name);
        console.log(imagePath)

        if (fs.existsSync(imagePath)) {
            fs.unlinkSync(imagePath);
            return res.status(200).json({ message: 'File deleted successfully' });
        } else {
            return res.status(404).json({ error: 'File not found' });
        }
    } catch (error) {
        console.error('Delete Error:', error);
        res.status(500).json({ error: 'Internal Server Error' });
    }
});
router.post("/upload-file",upload.single('file'), async (req, res) => {
    try {
        const file = req.file;
        console.log(req.body)
        if (!file) {
            return res.status(400).json({ error: 'No file uploaded' });
        }
        const post =Detail.create({
            files:file.filename
        })
        let {
            treatment,
            diagnosis,
            hhnumber,
            doctorId}=req.body;

            const postData= await Detail.create({
                treatment:treatment,
                diagnosis:diagnosis,
                hhNumber:hhnumber,
                doctorAddress:doctorId,
                files:file.filename
            });
            if(!postData){
                res.status(201).json({
                    error:"file not uploaded successfully",
                })
            }
        res.status(200).json({ 
            message: 'File uploaded successfully', 
            filename: file.originalname,
        });
    } catch (error) {
        console.error('File Upload Error:', error);
        res.status(500).json({ error: 'Internal Server Error' });
    }
});

export default router;