import {
  Injectable,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { User } from './entities/user.entity';
import { Role } from './entities/role.entity';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private usersRepository: Repository<User>,
    @InjectRepository(Role)
    private rolesRepository: Repository<Role>,
  ) {}

  async create(createUserDto: CreateUserDto): Promise<User> {
    // Verificar si el email ya existe
    const existingUser = await this.usersRepository.findOne({
      where: { email: createUserDto.email },
    });

    if (existingUser) {
      throw new ConflictException('El correo electrónico ya está registrado');
    }

    // Hash del password
    const hashedPassword = await bcrypt.hash(createUserDto.password, 10);

    // Obtener rol 'user' por defecto
    let userRole = await this.rolesRepository.findOne({
      where: { name: 'user' },
    });

    // Si no existe el rol, crearlo
    if (!userRole) {
      userRole = await this.rolesRepository.save({
        name: 'user',
        description: 'Usuario regular',
      });
    }

    // Crear usuario
    const user = this.usersRepository.create({
      ...createUserDto,
      password: hashedPassword,
      role: userRole,
    });

    const savedUser = await this.usersRepository.save(user);

    // Eliminar password de la respuesta
    const { password: _, ...userWithoutPassword } = savedUser;
    return userWithoutPassword as User;
  }

  async findAll(): Promise<User[]> {
    const users = await this.usersRepository.find({
      relations: ['role'],
      order: { createdAt: 'DESC' },
    });

    // Eliminar passwords
    return users.map((user) => {
      const { password: _, ...userWithoutPassword } = user;
      return userWithoutPassword as User;
    });
  }

  async findOne(id: number): Promise<User> {
    const user = await this.usersRepository.findOne({
      where: { id },
      relations: ['role'],
    });

    if (!user) {
      throw new NotFoundException('Usuario no encontrado');
    }

    const { password: _, ...userWithoutPassword } = user;
    return userWithoutPassword as User;
  }

  async findByEmail(email: string): Promise<User | null> {
    return this.usersRepository.findOne({
      where: { email },
      relations: ['role'],
    });
  }

  async update(id: number, updateUserDto: UpdateUserDto): Promise<User> {
    const user = await this.usersRepository.findOne({ where: { id } });

    if (!user) {
      throw new NotFoundException('Usuario no encontrado');
    }

    // Si se actualiza el password, hashearlo
    if (updateUserDto.password) {
      updateUserDto.password = await bcrypt.hash(updateUserDto.password, 10);
    }

    Object.assign(user, updateUserDto);
    const savedUser = await this.usersRepository.save(user);

    const { password: _, ...userWithoutPassword } = savedUser;
    return userWithoutPassword as User;
  }

  async remove(id: number): Promise<void> {
    const user = await this.usersRepository.findOne({ where: { id } });

    if (!user) {
      throw new NotFoundException('Usuario no encontrado');
    }

    await this.usersRepository.remove(user);
  }

  // Estadísticas para admin
  async getStats(): Promise<any> {
    const totalUsers = await this.usersRepository.count();
    const activeUsers = await this.usersRepository.count({
      where: { isActive: true },
    });

    return {
      totalUsers,
      activeUsers,
      inactiveUsers: totalUsers - activeUsers,
    };
  }

  // Inicializar roles por defecto
  async initializeRoles(): Promise<void> {
    const roles = [
      { name: 'admin', description: 'Administrador del sistema' },
      { name: 'user', description: 'Usuario regular' },
    ];

    for (const roleData of roles) {
      const existingRole = await this.rolesRepository.findOne({
        where: { name: roleData.name },
      });

      if (!existingRole) {
        await this.rolesRepository.save(roleData);
      }
    }
  }

  // Crear admin por defecto si no existe
  async createDefaultAdmin(): Promise<void> {
    await this.initializeRoles();

    const adminEmail = 'admin@sistema.com';
    const existingAdmin = await this.usersRepository.findOne({
      where: { email: adminEmail },
    });

    if (!existingAdmin) {
      const adminRole = await this.rolesRepository.findOne({
        where: { name: 'admin' },
      });

      if (adminRole) {
        const hashedPassword = await bcrypt.hash('admin123', 10);

        const adminUser = this.usersRepository.create({
          firstName: 'Admin',
          lastName: 'Sistema',
          email: adminEmail,
          password: hashedPassword,
          role: adminRole,
        });
        await this.usersRepository.save(adminUser);

        console.log('Admin por defecto creado: admin@sistema.com / admin123');
      }
    }
  }
}
