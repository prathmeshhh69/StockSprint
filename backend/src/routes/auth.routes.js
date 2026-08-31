const express=require('express')
const authController=require('../controllers/auth.controller')
const authMiddleware=require('../middlewares/auth.middleware')
const router=express.Router()

router.post('/register',authController.register);
router.post('/login',authController.loginUser)
router.get('/me',authMiddleware.authenticate,authController.getMe);
module.exports=router