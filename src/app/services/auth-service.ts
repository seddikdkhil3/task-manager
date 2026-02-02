import { inject, Injectable, signal } from '@angular/core';
import { Auth, signInWithEmailAndPassword, createUserWithEmailAndPassword, UserCredential, signInWithPopup, GoogleAuthProvider } from '@angular/fire/auth';
import { Firestore, collection, addDoc, getDocs, QueryConstraint, query, where, doc, deleteDoc, updateDoc, getDoc, setDoc } from '@angular/fire/firestore';

export interface RegisterData {
  email: string;
  password: string;
  displayName?: string;
}

export interface AuthResult {
  success: boolean;
  message: string;
}

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private readonly auth = inject(Auth);
  private readonly firestore = inject(Firestore);

  readonly isLoading = signal(false);
  readonly error = signal<string | null>(null);
  readonly taskName = signal('');
  readonly deadline = signal('');
  readonly description = signal('');
  readonly priority = signal('medium');
  readonly showForm = signal(false);
  readonly tasks = signal<any[]>([]);

  async signin(email: string, password: string): Promise<AuthResult> {
    this.isLoading.set(true);
    this.error.set(null);

    try {
      const credentials: UserCredential = await signInWithEmailAndPassword(this.auth, email, password);
      console.log('Login successful', credentials);
      return { success: true, message: 'Login successful' };
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'An unknown error occurred';
      console.error('Login failed', err);
      this.error.set(errorMessage);
      return { success: false, message: `Login failed: ${errorMessage}` };
    } finally {
      this.isLoading.set(false);
    }
  }

  async register(userData: RegisterData): Promise<AuthResult> {
    this.isLoading.set(true);
    this.error.set(null);

    try {
      const newUser: UserCredential = await createUserWithEmailAndPassword(this.auth, userData.email, userData.password);
      console.log('Registration successful', newUser);
      
      // Save user information to Firestore
      await this.saveUserToDatabase({
        uid: newUser.user.uid,
        email: userData.email,
        displayName: userData.displayName || userData.email.split('@')[0],
        createdAt: new Date()
      });
      
      return { success: true, message: 'Registration successful' };
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'An unknown error occurred';
      console.error('Registration failed', err);
      this.error.set(errorMessage);
      return { success: false, message: `Registration failed: ${errorMessage}` };
    } finally {
      this.isLoading.set(false);
    }
  }

  async signInWithGoogle(): Promise<AuthResult> {
    this.isLoading.set(true);
    this.error.set(null);

    try {
      const provider = new GoogleAuthProvider();
      const result: UserCredential = await signInWithPopup(this.auth, provider);
      const user = result.user;

      console.log('Google Sign-in successful', user);

      // Save or update user information to Firestore
      await this.saveUserToDatabase({
        uid: user.uid,
        email: user.email,
        displayName: user.displayName || 'Google User',
        photoURL: user.photoURL,
        createdAt: new Date(),
        provider: 'google'
      });

      return { success: true, message: 'Google sign-in successful' };
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'An unknown error occurred';
      console.error('Google Sign-in failed', err);
      this.error.set(errorMessage);
      return { success: false, message: `Google sign-in failed: ${errorMessage}` };
    } finally {
      this.isLoading.set(false);
    }
  }
  async addTask(): Promise<void> {
    if (!this.taskName() || !this.deadline()) {
      alert('Task name and deadline are required');
      return;
    }

    const currentUser = this.auth.currentUser;
    if (!currentUser) {
      alert('User not authenticated');
      return;
    }

    const task = {
      userId: currentUser.uid,
      name: this.taskName(),
      deadline: this.deadline(),
      description: this.description(),
      priority: this.priority(),
      completed: false,
      createdAt: new Date()
    };

    try {
      const tasksRef = collection(this.firestore, 'tasks');
      await addDoc(tasksRef, task);
      console.log('Task saved to Firebase with userId:', currentUser.uid);

      // Reset form
      this.taskName.set('');
      this.deadline.set('');
      this.description.set('');
      this.priority.set('medium');
      this.showForm.set(false);
    } catch (error) {
      console.error('Error adding task:', error);
    }
  }


  async getTasks(): Promise<any[]> {
    this.isLoading.set(true);
    
    try {
      const currentUser = this.auth.currentUser;
      if (!currentUser) {
        console.warn('No authenticated user');
        return [];
      }

      const tasksRef = collection(this.firestore, 'tasks');
      const q = query(tasksRef, where('userId', '==', currentUser.uid));
      const snapshot = await getDocs(q);
      
      const tasksList = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      
      this.tasks.set(tasksList);
      console.log('Tasks fetched for user:', currentUser.uid, tasksList);
      return tasksList;
    } catch (error) {
      console.error('Error fetching tasks:', error);
      this.error.set(error instanceof Error ? error.message : 'Failed to fetch tasks');
      return [];
    } finally {
      this.isLoading.set(false);
    }
  }

  async deleteTask(taskId: string): Promise<void> {
    try {
      const taskRef = doc(this.firestore, 'tasks', taskId);
      await deleteDoc(taskRef);
      console.log('Task deleted:', taskId);
    } catch (error) {
      console.error('Error deleting task:', error);
      this.error.set(error instanceof Error ? error.message : 'Failed to delete task');
    }
  }

  async updateTask(taskId: string, updates: any): Promise<void> {
    try {
      const taskRef = doc(this.firestore, 'tasks', taskId);
      await updateDoc(taskRef, updates);
      console.log('Task updated:', taskId);
    } catch (error) {
      console.error('Error updating task:', error);
      this.error.set(error instanceof Error ? error.message : 'Failed to update task');
    }
  }

  async saveUserToDatabase(userData: any): Promise<void> {
    try {
      const usersRef = collection(this.firestore, 'users');
      const userDocRef = doc(usersRef, userData.uid);
      await setDoc(userDocRef, userData, { merge: true });
      console.log('User saved to database:', userData.uid);
    } catch (error) {
      console.error('Error saving user to database:', error);
    }
  }

  async getUserData(userId: string): Promise<any> {
    try {
      const usersRef = collection(this.firestore, 'users');
      const userDocRef = doc(usersRef, userId);
      const userDoc = await getDoc(userDocRef);
      
      if (userDoc.exists()) {
        return userDoc.data();
      }
      console.warn('User document not found for uid:', userId);
      return null;
    } catch (error) {
      console.error('Error fetching user data:', error);
      return null;
    }
  }
}