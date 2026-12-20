import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';

import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { Note } from './note.entity.js';

@Injectable()
export class NotesService {
  constructor(
    @InjectRepository(Note)
    private readonly noteRepository: Repository<Note>,
  ) {}

  // Create a personal note
  async create(employeeId: number, title: string, content: string) {
    const note = this.noteRepository.create({
      employeeId,
      title,
      content,
    });

    return this.noteRepository.save(note);
  }

  // Get all notes belonging to the employee
  async findAll(employeeId: number) {
    return this.noteRepository.find({
      where: { employeeId },
      order: { createdAt: 'DESC' },
    });
  }
  // Get deleted notes belonging to the employee
  async findDeleted(employeeId: number) {
    return this.noteRepository
      .find({
        where: { employeeId },
        withDeleted: true,
        order: { createdAt: 'DESC' },
      })
      .then((notes) => notes.filter((note) => note.deletedAt !== null));
  }

  // Get one note belonging to the employee
  async findOne(id: number, employeeId: number) {
    const note = await this.noteRepository.findOne({
      where: { id },
    });

    if (!note) {
      throw new NotFoundException('Note not found');
    }

    if (note.employeeId !== employeeId) {
      throw new ForbiddenException("You cannot access another employee's note");
    }

    return note;
  }

  // Update a personal note
  async update(
    id: number,
    employeeId: number,
    title?: string,
    content?: string,
  ) {
    const note = await this.findOne(id, employeeId);

    if (title !== undefined) {
      note.title = title;
    }

    if (content !== undefined) {
      note.content = content;
    }

    return this.noteRepository.save(note);
  }

  // Soft-delete a personal note
  async remove(id: number, employeeId: number) {
    await this.findOne(id, employeeId);

    await this.noteRepository.softDelete({
      id,
      employeeId,
    });

    return {
      message: 'Note deleted successfully',
      id,
    };
  }

  // Restore a deleted personal note
  async restore(id: number, employeeId: number) {
    const note = await this.noteRepository.findOne({
      where: { id, employeeId },
      withDeleted: true,
    });

    if (!note) {
      throw new NotFoundException('Note not found');
    }

    if (note.deletedAt === null) {
      throw new NotFoundException('Deleted note not found');
    }

    await this.noteRepository.restore({
      id,
      employeeId,
    });

    return {
      message: 'Note restored successfully',
      id,
    };
  }

  
}
