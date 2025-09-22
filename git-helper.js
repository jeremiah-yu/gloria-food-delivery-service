#!/usr/bin/env node

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

console.log('🔧 Git Repository Helper\n');

function runCommand(command, description) {
  try {
    console.log(`📋 ${description}...`);
    const result = execSync(command, { encoding: 'utf8', cwd: process.cwd() });
    console.log(`✅ ${description} completed\n`);
    return result;
  } catch (error) {
    console.log(`❌ ${description} failed: ${error.message}\n`);
    return null;
  }
}

function checkGitStatus() {
  console.log('📊 Repository Status:');
  runCommand('git status --short', 'Checking git status');
  runCommand('git log --oneline -5', 'Recent commits');
  runCommand('git branch', 'Current branches');
}

function setupRemote() {
  console.log('🌐 Remote Repository Setup:');
  console.log('1. Create a new repository on GitHub/GitLab/Bitbucket');
  console.log('2. Copy the repository URL');
  console.log('3. Run: git remote add origin <repository-url>');
  console.log('4. Run: git push -u origin master\n');
}

function createFeatureBranch() {
  const branchName = process.argv[2];
  if (!branchName) {
    console.log('❌ Please provide a branch name: node git-helper.js feature-branch-name');
    return;
  }
  
  runCommand(`git checkout -b feature/${branchName}`, `Creating feature branch: ${branchName}`);
}

function commitChanges() {
  const message = process.argv[2] || 'Update code';
  runCommand('git add .', 'Adding all changes');
  runCommand(`git commit -m "${message}"`, `Committing changes: ${message}`);
}

function pushChanges() {
  runCommand('git push', 'Pushing changes to remote');
}

function showHelp() {
  console.log('🚀 Git Helper Commands:');
  console.log('');
  console.log('Status & Info:');
  console.log('  node git-helper.js status     - Show repository status');
  console.log('  node git-helper.js remote     - Show remote setup instructions');
  console.log('');
  console.log('Branch Management:');
  console.log('  node git-helper.js feature <name>  - Create feature branch');
  console.log('  node git-helper.js commit [message] - Commit changes');
  console.log('  node git-helper.js push            - Push changes');
  console.log('');
  console.log('Examples:');
  console.log('  node git-helper.js status');
  console.log('  node git-helper.js feature add-order-tracking');
  console.log('  node git-helper.js commit "Add order tracking functionality"');
  console.log('  node git-helper.js push');
}

// Main command handling
const command = process.argv[2];

switch (command) {
  case 'status':
    checkGitStatus();
    break;
  case 'remote':
    setupRemote();
    break;
  case 'feature':
    createFeatureBranch();
    break;
  case 'commit':
    commitChanges();
    break;
  case 'push':
    pushChanges();
    break;
  case 'help':
  case '--help':
  case '-h':
    showHelp();
    break;
  default:
    showHelp();
    break;
}
