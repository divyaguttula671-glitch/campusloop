require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../models/User');
const Resource = require('../models/Resource');
const ExchangeRequest = require('../models/ExchangeRequest');
const Notification = require('../models/Notification');
const Review = require('../models/Review');
const Report = require('../models/Report');
const { connectDB } = require('../config/db');

const seedDatabase = async (exitOnComplete = true) => {
  try {
    console.log('[Seed] Starting database seed process...');

    // Clean existing records safely
    await Promise.all([
      User.deleteMany({}),
      Resource.deleteMany({}),
      ExchangeRequest.deleteMany({}),
      Notification.deleteMany({}),
      Review.deleteMany({}),
      Report.deleteMany({}),
    ]);

    console.log('[Seed] Cleaned existing collections.');

    // 1. Create Users
    const passwordHashAdmin = await User.hashPassword('AdminPassword123!');
    const passwordHashStudent = await User.hashPassword('StudentPassword123!');

    const admin = await User.create({
      name: 'Campus Admin',
      email: 'admin@campusloop.edu',
      passwordHash: passwordHashAdmin,
      college: 'Apex University of Technology',
      department: 'Academic Administration',
      academicYear: 'Faculty/Other',
      role: 'admin',
      accountStatus: 'active',
      profileImage: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&auto=format&fit=crop&q=80',
    });

    const student1 = await User.create({
      name: 'Aarav Sharma',
      email: 'aarav.sharma@campusloop.edu',
      passwordHash: passwordHashStudent,
      college: 'Apex University of Technology',
      department: 'Computer Science & Engineering',
      academicYear: '3rd Year',
      role: 'student',
      accountStatus: 'active',
      profileImage: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=200&auto=format&fit=crop&q=80',
    });

    const student2 = await User.create({
      name: 'Priya Patel',
      email: 'priya.patel@campusloop.edu',
      passwordHash: passwordHashStudent,
      college: 'Apex University of Technology',
      department: 'Artificial Intelligence & Data Science',
      academicYear: '2nd Year',
      role: 'student',
      accountStatus: 'active',
      profileImage: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200&auto=format&fit=crop&q=80',
    });

    const student3 = await User.create({
      name: 'Rohan Verma',
      email: 'rohan.verma@campusloop.edu',
      passwordHash: passwordHashStudent,
      college: 'Apex University of Technology',
      department: 'Mechanical Engineering',
      academicYear: '4th Year',
      role: 'student',
      accountStatus: 'active',
      profileImage: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&auto=format&fit=crop&q=80',
    });

    const student4 = await User.create({
      name: 'Sneha Reddy',
      email: 'sneha.reddy@campusloop.edu',
      passwordHash: passwordHashStudent,
      college: 'Apex University of Technology',
      department: 'Electronics & Communication',
      academicYear: '1st Year',
      role: 'student',
      accountStatus: 'active',
      profileImage: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=200&auto=format&fit=crop&q=80',
    });

    console.log('[Seed] Created 5 verified demonstration users (1 admin, 4 students).');

    // 2. Create Resources
    const resourcesData = [
      // 3 Textbooks
      {
        title: 'Introduction to Algorithms (CLRS) — 4th Edition',
        description: 'Comprehensive algorithmic foundation textbook covering graph theory, dynamic programming, and data structures. Unmarked pages, sturdy hardcover. Great for semester exams and technical interview prep.',
        category: 'Books',
        type: 'Borrow',
        condition: 'Like New',
        owner: student1._id,
        availability: 'Available',
        campusLocation: 'Central Library, 2nd Floor Study Hall',
        department: 'Computer Science & Engineering',
        academicYear: '2nd Year',
        images: ['https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=800&auto=format&fit=crop&q=80'],
        viewCount: 42,
      },
      {
        title: 'Higher Engineering Mathematics by B.S. Grewal (44th Edition)',
        description: 'Standard textbook for Engineering Mathematics I, II & III. Contains complete step-by-step solved questions on differential equations, vector calculus, and numerical methods.',
        category: 'Books',
        type: 'Exchange',
        condition: 'Good',
        owner: student3._id,
        availability: 'Available',
        campusLocation: 'Mechanical Workshop / Block B Cafeteria',
        department: 'Mechanical Engineering',
        academicYear: '1st Year',
        images: ['https://images.unsplash.com/photo-1532012164546-f432f2e3777a?w=800&auto=format&fit=crop&q=80'],
        viewCount: 28,
      },
      {
        title: 'Operating System Concepts (Silberschatz Dinosaur Book, 10th Ed)',
        description: 'Covers process scheduling, virtualization, file systems, and concurrency primitives with real Linux & Windows examples. Light highlighter markings in chapter 3 and 5.',
        category: 'Books',
        type: 'Borrow',
        condition: 'Good',
        owner: student2._id,
        availability: 'Available',
        campusLocation: 'Tech Park Lobby / CS Department',
        department: 'Computer Science & Engineering',
        academicYear: '3rd Year',
        images: ['https://images.unsplash.com/photo-1497633762265-9d179a990aa6?w=800&auto=format&fit=crop&q=80'],
        viewCount: 35,
      },

      // 3 Sets of Study Notes
      {
        title: 'Machine Learning & Deep Learning Handwritten Lecture Notes',
        description: 'Full semester handwritten and spiral-bound notes on supervised learning, CNNs, backprop derivations, and PyTorch tips. Extremely neat diagrams and formulas.',
        category: 'Notes',
        type: 'Donate',
        condition: 'New',
        owner: student2._id,
        availability: 'Available',
        campusLocation: 'AI Lab / Student Hub',
        department: 'Artificial Intelligence & Data Science',
        academicYear: '3rd Year',
        images: ['https://images.unsplash.com/photo-1455390582262-044cdead277a?w=800&auto=format&fit=crop&q=80'],
        viewCount: 64,
      },
      {
        title: 'Data Structures & Algorithms Comprehensive Revision Cheat Sheets',
        description: 'Concise summary of Trees, Graphs, Sorting algorithms, Time complexity tables, and LeetCode top patterns. Perfect for quick exam revision and placement prep.',
        category: 'Notes',
        type: 'Donate',
        condition: 'Like New',
        owner: student1._id,
        availability: 'Available',
        campusLocation: 'Main Auditorium Foyer',
        department: 'Computer Science & Engineering',
        academicYear: '2nd Year',
        images: ['https://images.unsplash.com/photo-1503676260728-1c00da094a0b?w=800&auto=format&fit=crop&q=80'],
        viewCount: 51,
      },
      {
        title: 'Digital Signal Processing (DSP) Handwritten Formula Book & Solved Papers',
        description: 'Includes complete Z-Transform, DFT/FFT computations, and filter design calculations with step-by-step past 5-year university paper solutions.',
        category: 'Notes',
        type: 'Exchange',
        condition: 'Good',
        owner: student4._id,
        availability: 'Available',
        campusLocation: 'ECE Seminar Hall',
        department: 'Electronics & Communication',
        academicYear: '3rd Year',
        images: ['https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=800&auto=format&fit=crop&q=80'],
        viewCount: 19,
      },

      // 2 Scientific Calculators
      {
        title: 'Casio FX-991EX ClassWiz Advanced Scientific Calculator',
        description: 'High-resolution natural textbook display with matrix, equation solver, polynomial root finder, and numerical calculus. Fresh battery included.',
        category: 'Electronics',
        type: 'Borrow',
        condition: 'Like New',
        owner: student1._id,
        availability: 'Available',
        campusLocation: 'Block A, Faculty Lounge Entrance',
        department: 'Computer Science & Engineering',
        academicYear: '1st Year',
        images: ['https://images.unsplash.com/photo-1594980596870-8aa52a78d8cd?w=800&auto=format&fit=crop&q=80'],
        viewCount: 88,
      },
      {
        title: 'Texas Instruments TI-36X Pro Engineering Calculator',
        description: 'Multi-view display showing multiple calculations at once. Approved for FE exams and university semester finals. Includes protective slide case.',
        category: 'Electronics',
        type: 'Borrow',
        condition: 'Good',
        owner: student3._id,
        availability: 'Available',
        campusLocation: 'Mechanical Design Studio',
        department: 'Mechanical Engineering',
        academicYear: '2nd Year',
        images: ['https://images.unsplash.com/photo-1611125832047-1d7ad1e8e48f?w=800&auto=format&fit=crop&q=80'],
        viewCount: 45,
      },

      // 2 Engineering Drawing Instruments
      {
        title: 'Omega Complete Mini Drafter with Clamp & Steel Rod',
        description: 'Precision mini-drafter for Engineering Graphics and Machine Drawing. Smooth angle lock, clear millimeter scale markings, and damage-free clamp.',
        category: 'Stationery',
        type: 'Borrow',
        condition: 'Good',
        owner: student3._id,
        availability: 'Available',
        campusLocation: 'Graphics Drawing Hall 102',
        department: 'Mechanical Engineering',
        academicYear: '1st Year',
        images: ['https://images.unsplash.com/photo-1581291518857-4e27b48ff24e?w=800&auto=format&fit=crop&q=80'],
        viewCount: 72,
      },
      {
        title: 'Professional Engineering Compass & Technical Geometry Drafting Box',
        description: 'Heavy brass compass set with extension arm, ruling pen adapter, center wheel adjustment, and replacement graphite leads. Essential for civil and mechanical graphics.',
        category: 'Stationery',
        type: 'Exchange',
        condition: 'Like New',
        owner: student4._id,
        availability: 'Available',
        campusLocation: 'Architecture Building Atrium',
        department: 'Civil / Mechanical Engineering',
        academicYear: '1st Year',
        images: ['https://images.unsplash.com/photo-1513542789411-b6a5d4f31634?w=800&auto=format&fit=crop&q=80'],
        viewCount: 38,
      },

      // 3 Other Educational Resources
      {
        title: 'Arduino Mega 2560 R3 Microcontroller Sensor Starter Kit',
        description: 'Includes genuine Arduino Mega board, breadboard, ultrasonic sensors, servos, stepper motor, LCD 1602 display, and jumper wires. Perfect for robotics mini-projects.',
        category: 'Lab Equipment',
        type: 'Borrow',
        condition: 'Like New',
        owner: student2._id,
        availability: 'Available',
        campusLocation: 'Robotics & IoT Innovation Lab',
        department: 'Electronics & Communication',
        academicYear: '2nd Year',
        images: ['https://images.unsplash.com/photo-1553406830-ef2513450d76?w=800&auto=format&fit=crop&q=80'],
        viewCount: 97,
      },
      {
        title: 'Digital Multimeter with Auto-Ranging, Probe Clips & Temp Sensor',
        description: 'Accurate True-RMS multimeter for measuring DC/AC voltage, current, resistance, continuity buzzer, and diodes. Safe for basic electronics labs and hobby circuits.',
        category: 'Lab Equipment',
        type: 'Borrow',
        condition: 'Good',
        owner: student4._id,
        availability: 'Available',
        campusLocation: 'Hardware Workshop Block C',
        department: 'Electronics & Communication',
        academicYear: '2nd Year',
        images: ['https://images.unsplash.com/photo-1581092160607-ee22621dd758?w=800&auto=format&fit=crop&q=80'],
        viewCount: 53,
      },
      {
        title: 'GRE General Test Official Prep Bundle & Vocabulary Flashcards',
        description: 'Set of 3 official ETS guides (General, Quantitative, Verbal) along with 500 essential vocabulary flashcards in ring binders. Pristine condition with unwritten practice tests.',
        category: 'Other',
        type: 'Donate',
        condition: 'Like New',
        owner: student3._id,
        availability: 'Available',
        campusLocation: 'Career Counseling Cell / Placement Office',
        department: 'All Departments',
        academicYear: '4th Year',
        images: ['https://images.unsplash.com/photo-1434030216411-0b793f4b4173?w=800&auto=format&fit=crop&q=80'],
        viewCount: 80,
      },
    ];

    const createdResources = await Resource.insertMany(resourcesData);
    console.log(`[Seed] Created ${createdResources.length} rich educational resources across all categories.`);

    // 3. Create Sample Exchange Requests
    const sampleRequest = await ExchangeRequest.create({
      resource: createdResources[0]._id, // CLRS Algorithms
      requester: student2._id, // Priya requests Aarav's book
      owner: student1._id,
      requestType: 'Borrow',
      message: 'Hi Aarav, I have my Algorithms mid-terms next week. Could I borrow your CLRS book for 10 days? Will take great care of it!',
      borrowDurationDays: 10,
      status: 'Pending',
    });

    // Create a completed exchange for demonstration
    const completedRequest = await ExchangeRequest.create({
      resource: createdResources[6]._id, // Casio FX-991EX
      requester: student4._id, // Sneha borrowed from Aarav
      owner: student1._id,
      requestType: 'Borrow',
      message: 'Need calculator for my Physics practical exam tomorrow.',
      borrowDurationDays: 2,
      status: 'Completed',
      startDate: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
      dueDate: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
      returnedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
      completedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
    });

    // 4. Create Sample Notifications
    await Notification.create([
      {
        recipient: student1._id,
        type: 'NEW_REQUEST',
        title: 'New Borrow Request',
        message: 'Priya Patel sent a borrow request for "Introduction to Algorithms (CLRS) — 4th Edition".',
        relatedResource: createdResources[0]._id,
        relatedRequest: sampleRequest._id,
        read: false,
      },
      {
        recipient: student4._id,
        type: 'TRANSACTION_COMPLETED',
        title: 'Transaction Completed!',
        message: 'The borrow exchange for "Casio FX-991EX ClassWiz" has been marked as completed.',
        relatedResource: createdResources[6]._id,
        relatedRequest: completedRequest._id,
        read: true,
      },
    ]);

    // 5. Create Sample Review
    await Review.create({
      reviewer: student4._id,
      reviewedUser: student1._id,
      request: completedRequest._id,
      rating: 5,
      comment: 'Super fast response! The calculator was in great condition with fresh batteries. Really helpful peer.',
    });

    // 6. Create Sample Report for Admin Moderation
    await Report.create({
      reporter: student3._id,
      reportedResource: createdResources[1]._id,
      reason: 'Misleading Information',
      description: 'Reported to test the admin moderation queue. Note that description and condition match nicely.',
      status: 'Pending',
    });

    console.log('[Seed] Database seeding completed successfully!');
    if (exitOnComplete) {
      process.exit(0);
    }
  } catch (error) {
    console.error('[Seed] Database seeding failed:', error);
    if (exitOnComplete) {
      process.exit(1);
    }
  }
};

if (require.main === module) {
  connectDB().then(() => {
    seedDatabase(true);
  });
}

module.exports = seedDatabase;
