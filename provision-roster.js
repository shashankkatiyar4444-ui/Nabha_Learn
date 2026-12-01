require('dotenv').config();
const mongoose=require('mongoose');
const bcrypt=require('bcryptjs');
const {models:{User}}=require('./server');
const {roster}=require('./seed');

async function main(){
  await mongoose.connect(process.env.MONGODB_URI||'mongodb://127.0.0.1:27017/nabha_learn');
  const password=await bcrypt.hash('Learn@123',12);
  await User.updateOne({email:'teacher@nabha.local'},{$set:{role:'teacher',subject:'All'},$setOnInsert:{name:'Aarav Sharma',password}},{upsert:true});
  const subjects=['Mathematics','Science','English','Hindi','Social Studies'];
  const slugs=['mathematics','science','english','hindi','social-studies'];
  const subjectTeachers={};
  for(let i=0;i<subjects.length;i++){
    const email=`${slugs[i]}.teacher@nabha.local`;
    const teacher=await User.findOneAndUpdate({email},{$set:{name:`${subjects[i]} Teacher`,role:'teacher',subject:subjects[i]},$setOnInsert:{password}},{upsert:true,new:true});
    subjectTeachers[subjects[i]]=teacher._id;
  }
  for(const student of roster){
    const {name,email,grade,stream,subject}=student;
    await User.updateOne({email},{$set:{name,role:'student',grade,stream:stream||null,subject,teacher:subjectTeachers[subject]},$setOnInsert:{password}},{upsert:true});
  }
  console.log(`Provisioned ${subjects.length} subject teachers and ${roster.length} class-assigned student accounts. Existing quiz results and lesson completions were preserved.`);
  await mongoose.disconnect();
}
main().catch(async e=>{console.error(e);await mongoose.disconnect();process.exit(1);});
