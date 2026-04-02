import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { User, UserRole } from '../users/user.entity';
import { Warehouse, WarehouseStatus } from '../warehouses/warehouse.entity';
import { Supplier } from '../suppliers/supplier.entity';
import { Product } from '../products/product.entity';
import { Stock } from '../stock/stock.entity';
import { InboundTransaction } from '../inbound/inbound-transaction.entity';
import { InboundItem } from '../inbound/inbound-item.entity';
import {
  OutboundTransaction,
  DestinationType,
} from '../outbound/outbound-transaction.entity';
import { OutboundItem } from '../outbound/outbound-item.entity';

@Injectable()
export class DatabaseSeederService {
  private readonly logger = new Logger(DatabaseSeederService.name);

  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    @InjectRepository(Warehouse)
    private readonly warehouseRepository: Repository<Warehouse>,
    @InjectRepository(Supplier)
    private readonly supplierRepository: Repository<Supplier>,
    @InjectRepository(Product)
    private readonly productRepository: Repository<Product>,
    @InjectRepository(Stock)
    private readonly stockRepository: Repository<Stock>,
    @InjectRepository(InboundTransaction)
    private readonly inboundTransactionRepository: Repository<InboundTransaction>,
    @InjectRepository(InboundItem)
    private readonly inboundItemRepository: Repository<InboundItem>,
    @InjectRepository(OutboundTransaction)
    private readonly outboundTransactionRepository: Repository<OutboundTransaction>,
    @InjectRepository(OutboundItem)
    private readonly outboundItemRepository: Repository<OutboundItem>,
  ) {}

  async seed() {
    try {
      this.logger.log('🌱 Starting database seeding...');

      // Clear existing data (in reverse order of dependencies)
      await this.clearDatabase();

      // Seed data in order of dependencies
      const users = await this.seedUsers();
      const warehouses = await this.seedWarehouses();
      const suppliers = await this.seedSuppliers();
      const products = await this.seedProducts();
      //   const stocks = await this.seedStocks(warehouses, products);
      await this.seedInboundTransactions(
        warehouses,
        suppliers,
        products,
        users,
      );
      await this.seedOutboundTransactions(warehouses, products, users);

      this.logger.log('✅ Database seeding completed successfully!');
    } catch (error) {
      this.logger.error('❌ Error seeding database:', error);
      throw error;
    }
  }

  private async clearDatabase() {
    this.logger.log('🗑️  Clearing existing data...');
    // Use DELETE instead of TRUNCATE to avoid foreign key constraint issues
    await this.outboundItemRepository.createQueryBuilder().delete().execute();
    await this.outboundTransactionRepository
      .createQueryBuilder()
      .delete()
      .execute();
    await this.inboundItemRepository.createQueryBuilder().delete().execute();
    await this.inboundTransactionRepository
      .createQueryBuilder()
      .delete()
      .execute();
    await this.stockRepository.createQueryBuilder().delete().execute();
    await this.productRepository.createQueryBuilder().delete().execute();
    await this.supplierRepository.createQueryBuilder().delete().execute();
    await this.warehouseRepository.createQueryBuilder().delete().execute();
    await this.userRepository.createQueryBuilder().delete().execute();
    this.logger.log('✓ Database cleared');
  }

  private async seedUsers(): Promise<User[]> {
    this.logger.log('👤 Seeding users...');
    const password = await bcrypt.hash('Password123!', 10);

    const usersData = [
      {
        email: 'admin@warehouse.com',
        password,
        name: 'Nguyễn Văn Admin',
        role: UserRole.BUSINESS_MANAGER,
      },
      {
        email: 'manager@warehouse.com',
        password,
        name: 'Trần Thị Quản Lý',
        role: UserRole.WAREHOUSE_MANAGER,
      },
      {
        email: 'staff1@warehouse.com',
        password,
        name: 'Lê Văn Nhân Viên',
        role: UserRole.WAREHOUSE_STAFF,
      },
      {
        email: 'staff2@warehouse.com',
        password,
        name: 'Phạm Thị Thu',
        role: UserRole.WAREHOUSE_STAFF,
      },
      {
        email: 'business@warehouse.com',
        password,
        name: 'Hoàng Minh Kinh Doanh',
        role: UserRole.BUSINESS_MANAGER,
      },
    ];

    const users = this.userRepository.create(usersData);
    const savedUsers = await this.userRepository.save(users);
    this.logger.log(`✓ Created ${savedUsers.length} users`);
    return savedUsers;
  }

  private async seedWarehouses(): Promise<Warehouse[]> {
    this.logger.log('🏢 Seeding warehouses...');

    const warehousesData = [
      {
        code: 'WH-HN-001',
        name: 'Kho Miền Bắc',
        address: '123 Đường Giải Phóng, Quận Hai Bà Trưng, Hà Nội',
        status: WarehouseStatus.ACTIVE,
      },
      {
        code: 'WH-DN-001',
        name: 'Kho Miền Trung',
        address: '456 Đường 2/9, Quận Hải Châu, Đà Nẵng',
        status: WarehouseStatus.ACTIVE,
      },
      {
        code: 'WH-HCM-001',
        name: 'Kho Miền Nam',
        address: '789 Đường Nguyễn Văn Linh, Quận 7, TP.HCM',
        status: WarehouseStatus.ACTIVE,
      },
    ];

    const warehouses = this.warehouseRepository.create(warehousesData);
    const savedWarehouses = await this.warehouseRepository.save(warehouses);
    this.logger.log(`✓ Created ${savedWarehouses.length} warehouses`);
    return savedWarehouses;
  }

  private async seedSuppliers(): Promise<Supplier[]> {
    this.logger.log('🤝 Seeding suppliers...');

    const suppliersData = [
      {
        code: 'SUP-001',
        name: 'Nike Vietnam',
        contactPerson: 'Nguyễn Văn A',
        phone: '0901234567',
        email: 'vietnam@nike.com',
        address: 'Tầng 5, Tòa nhà ABC, Quận 1, TP.HCM',
      },
      {
        code: 'SUP-002',
        name: 'Adidas Vietnam',
        contactPerson: 'Trần Thị B',
        phone: '0902345678',
        email: 'vietnam@adidas.com',
        address: 'Tầng 10, Tòa nhà DEF, Quận 3, TP.HCM',
      },
      {
        code: 'SUP-003',
        name: "Biti's Hunter",
        contactPerson: 'Lê Văn C',
        phone: '0903456789',
        email: 'sales@bitis.com.vn',
        address: '123 Đường Hùng Vương, Bình Dương',
      },
      {
        code: 'SUP-004',
        name: 'Ananas',
        contactPerson: 'Phạm Thị D',
        phone: '0904567890',
        email: 'business@ananas.vn',
        address: '456 Đường Lê Lai, Quận 1, TP.HCM',
      },
    ];

    const suppliers = this.supplierRepository.create(suppliersData);
    const savedSuppliers = await this.supplierRepository.save(suppliers);
    this.logger.log(`✓ Created ${savedSuppliers.length} suppliers`);
    return savedSuppliers;
  }

  private async seedProducts(): Promise<Product[]> {
    this.logger.log('👟 Seeding products...');

    const productsData = [
      // Nike Products
      {
        sku: 'NIKE-AIR-001',
        name: 'Nike Air Max 270',
        brand: 'Nike',
        size: '42',
        color: 'Đen',
        category: 'Giày thể thao',
        unit: 'Đôi',
        price: 2500000,
        description: 'Giày thể thao Nike Air Max 270 chính hãng',
      },
      {
        sku: 'NIKE-AIR-002',
        name: 'Nike Air Max 270',
        brand: 'Nike',
        size: '39',
        color: 'Trắng',
        category: 'Giày thể thao',
        unit: 'Đôi',
        price: 2500000,
        description: 'Giày thể thao Nike Air Max 270 chính hãng',
      },
      {
        sku: 'NIKE-RUN-001',
        name: 'Nike Revolution 6',
        brand: 'Nike',
        size: '41',
        color: 'Xám',
        category: 'Giày chạy bộ',
        unit: 'Đôi',
        price: 1800000,
        description: 'Giày chạy bộ Nike Revolution 6',
      },
      // Adidas Products
      {
        sku: 'ADI-UB-001',
        name: 'Adidas Ultraboost 22',
        brand: 'Adidas',
        size: '42',
        color: 'Xanh dương',
        category: 'Giày chạy bộ',
        unit: 'Đôi',
        price: 3200000,
        description: 'Giày chạy bộ Adidas Ultraboost 22 cao cấp',
      },
      {
        sku: 'ADI-STAN-001',
        name: 'Adidas Stan Smith',
        brand: 'Adidas',
        size: '40',
        color: 'Trắng xanh',
        category: 'Giày sneaker',
        unit: 'Đôi',
        price: 2200000,
        description: 'Giày sneaker Adidas Stan Smith classic',
      },
      {
        sku: 'ADI-SUPER-001',
        name: 'Adidas Superstar',
        brand: 'Adidas',
        size: '38',
        color: 'Đen trắng',
        category: 'Giày sneaker',
        unit: 'Đôi',
        price: 2000000,
        description: 'Giày sneaker Adidas Superstar huyền thoại',
      },
      // Biti's Products
      {
        sku: 'BITIS-HUN-001',
        name: "Biti's Hunter X",
        brand: "Biti's",
        size: '42',
        color: 'Đen cam',
        category: 'Giày thể thao',
        unit: 'Đôi',
        price: 850000,
        description: "Giày thể thao Biti's Hunter X phiên bản giới hạn",
      },
      {
        sku: 'BITIS-HUN-002',
        name: "Biti's Hunter Street",
        brand: "Biti's",
        size: '39',
        color: 'Trắng',
        category: 'Giày thể thao',
        unit: 'Đôi',
        price: 750000,
        description: "Giày thể thao Biti's Hunter Street",
      },
      {
        sku: 'BITIS-EVA-001',
        name: "Biti's Eva Foam",
        brand: "Biti's",
        size: '40',
        color: 'Xanh lá',
        category: 'Dép',
        unit: 'Đôi',
        price: 250000,
        description: "Dép Biti's Eva Foam siêu nhẹ",
      },
      // Ananas Products
      {
        sku: 'ANA-VIN-001',
        name: 'Ananas Vintas Jazico',
        brand: 'Ananas',
        size: '41',
        color: 'Đỏ',
        category: 'Giày sneaker',
        unit: 'Đôi',
        price: 650000,
        description: 'Giày Ananas Vintas Jazico phong cách Việt',
      },
      {
        sku: 'ANA-VIN-002',
        name: 'Ananas Vintas Monoguso',
        brand: 'Ananas',
        size: '40',
        color: 'Xám',
        category: 'Giày sneaker',
        unit: 'Đôi',
        price: 580000,
        description: 'Giày Ananas Vintas Monoguso tối giản',
      },
      {
        sku: 'ANA-TYPO-001',
        name: 'Ananas Typo',
        brand: 'Ananas',
        size: '39',
        color: 'Vàng',
        category: 'Giày sneaker',
        unit: 'Đôi',
        price: 520000,
        description: 'Giày Ananas Typo năng động',
      },
      // Additional Products
      {
        sku: 'NIKE-SANDAL-001',
        name: 'Nike Benassi',
        brand: 'Nike',
        size: 'Free size',
        color: 'Đen',
        category: 'Dép',
        unit: 'Đôi',
        price: 450000,
        description: 'Dép Nike Benassi thời trang',
      },
      {
        sku: 'ADI-SLIPPERS-001',
        name: 'Adidas Adilette',
        brand: 'Adidas',
        size: 'Free size',
        color: 'Trắng',
        category: 'Dép',
        unit: 'Đôi',
        price: 500000,
        description: 'Dép Adidas Adilette thoải mái',
      },
      {
        sku: 'BITIS-HEELS-001',
        name: "Biti's Cao Gót",
        brand: "Biti's",
        size: '37',
        color: 'Đen',
        category: 'Giày cao gót',
        unit: 'Đôi',
        price: 680000,
        description: "Giày cao gót Biti's thanh lịch",
      },
      {
        sku: 'NIKE-JORDAN-001',
        name: 'Nike Air Jordan 1',
        brand: 'Nike',
        size: '43',
        color: 'Đỏ đen',
        category: 'Giày thể thao',
        unit: 'Đôi',
        price: 4500000,
        description: 'Giày Nike Air Jordan 1 huyền thoại',
      },
      {
        sku: 'ADI-YEEZY-001',
        name: 'Adidas Yeezy Boost 350',
        brand: 'Adidas',
        size: '42',
        color: 'Xám',
        category: 'Giày sneaker',
        unit: 'Đôi',
        price: 5500000,
        description: 'Giày Adidas Yeezy Boost 350 cao cấp',
      },
      {
        sku: 'ANA-BASIC-001',
        name: 'Ananas Basas',
        brand: 'Ananas',
        size: '40',
        color: 'Trắng',
        category: 'Giày sneaker',
        unit: 'Đôi',
        price: 400000,
        description: 'Giày Ananas Basas cơ bản',
      },
      {
        sku: 'BITIS-RUN-001',
        name: "Biti's Running",
        brand: "Biti's",
        size: '41',
        color: 'Xanh dương',
        category: 'Giày chạy bộ',
        unit: 'Đôi',
        price: 600000,
        description: "Giày chạy bộ Biti's chuyên dụng",
      },
      {
        sku: 'NIKE-PEGASUS-001',
        name: 'Nike Pegasus 39',
        brand: 'Nike',
        size: '42',
        color: 'Xanh lá',
        category: 'Giày chạy bộ',
        unit: 'Đôi',
        price: 2800000,
        description: 'Giày chạy bộ Nike Pegasus 39 hiệu suất cao',
      },
    ];

    const products = this.productRepository.create(productsData);
    const savedProducts = await this.productRepository.save(products);
    this.logger.log(`✓ Created ${savedProducts.length} products`);
    return savedProducts;
  }

  private async seedStocks(
    warehouses: Warehouse[],
    products: Product[],
  ): Promise<Stock[]> {
    this.logger.log('📦 Seeding stocks...');

    const stocks: Stock[] = [];

    // Create stock for each product in each warehouse
    for (const warehouse of warehouses) {
      for (const product of products) {
        const quantity = Math.floor(Math.random() * 450) + 50; // Random 50-500
        const stock = this.stockRepository.create({
          warehouseId: warehouse.id,
          productId: product.id,
          quantity,
          minThreshold: 20,
          maxThreshold: 1000,
        });
        stocks.push(stock);
      }
    }

    const savedStocks = await this.stockRepository.save(stocks);
    this.logger.log(`✓ Created ${savedStocks.length} stock records`);
    return savedStocks;
  }

  private async seedInboundTransactions(
    warehouses: Warehouse[],
    suppliers: Supplier[],
    products: Product[],
    users: User[],
  ) {
    this.logger.log('📥 Seeding inbound transactions...');

    const manager = users.find((u) => u.role === UserRole.WAREHOUSE_MANAGER);

    const transactions: Array<{
      warehouse: Warehouse;
      supplier: Supplier;
      createdBy: User | undefined;
      totalAmount: number;
      notes: string;
      items: Array<{
        product: Product | undefined;
        quantity: number;
        unitPrice: number;
      }>;
    }> = [];

    // Transaction 1: Nike products to HN warehouse
    const tx1Items = [
      {
        product: products.find((p) => p.sku === 'NIKE-AIR-001'),
        quantity: 100,
        unitPrice: 2000000,
      },
      {
        product: products.find((p) => p.sku === 'NIKE-AIR-002'),
        quantity: 80,
        unitPrice: 2000000,
      },
      {
        product: products.find((p) => p.sku === 'NIKE-RUN-001'),
        quantity: 120,
        unitPrice: 1500000,
      },
    ];
    const tx1Total = tx1Items.reduce(
      (sum, item) => sum + item.quantity * item.unitPrice,
      0,
    );
    transactions.push({
      warehouse: warehouses[0],
      supplier: suppliers[0], // Nike
      createdBy: manager,
      totalAmount: tx1Total,
      notes: 'Nhập hàng Nike tháng 1/2026',
      items: tx1Items,
    });

    // Transaction 2: Adidas products to HCM warehouse
    const tx2Items = [
      {
        product: products.find((p) => p.sku === 'ADI-UB-001'),
        quantity: 60,
        unitPrice: 2800000,
      },
      {
        product: products.find((p) => p.sku === 'ADI-STAN-001'),
        quantity: 90,
        unitPrice: 1800000,
      },
    ];
    const tx2Total = tx2Items.reduce(
      (sum, item) => sum + item.quantity * item.unitPrice,
      0,
    );
    transactions.push({
      warehouse: warehouses[2],
      supplier: suppliers[1], // Adidas
      createdBy: manager,
      totalAmount: tx2Total,
      notes: 'Nhập hàng Adidas cao cấp',
      items: tx2Items,
    });

    // Transaction 3: Biti's products to DN warehouse
    const tx3Items = [
      {
        product: products.find((p) => p.sku === 'BITIS-HUN-001'),
        quantity: 150,
        unitPrice: 700000,
      },
      {
        product: products.find((p) => p.sku === 'BITIS-HUN-002'),
        quantity: 130,
        unitPrice: 650000,
      },
      {
        product: products.find((p) => p.sku === 'BITIS-EVA-001'),
        quantity: 200,
        unitPrice: 200000,
      },
    ];
    const tx3Total = tx3Items.reduce(
      (sum, item) => sum + item.quantity * item.unitPrice,
      0,
    );
    transactions.push({
      warehouse: warehouses[1],
      supplier: suppliers[2], // Biti's
      createdBy: manager,
      totalAmount: tx3Total,
      notes: "Nhập hàng Biti's Hunter mới",
      items: tx3Items,
    });

    // Transaction 4: Ananas products to HN warehouse
    const tx4Items = [
      {
        product: products.find((p) => p.sku === 'ANA-VIN-001'),
        quantity: 110,
        unitPrice: 550000,
      },
      {
        product: products.find((p) => p.sku === 'ANA-VIN-002'),
        quantity: 95,
        unitPrice: 500000,
      },
    ];
    const tx4Total = tx4Items.reduce(
      (sum, item) => sum + item.quantity * item.unitPrice,
      0,
    );
    transactions.push({
      warehouse: warehouses[0],
      supplier: suppliers[3], // Ananas
      createdBy: manager,
      totalAmount: tx4Total,
      notes: 'Nhập hàng Ananas Vintas',
      items: tx4Items,
    });

    // Transaction 5: Mixed Nike products to HCM
    const tx5Items = [
      {
        product: products.find((p) => p.sku === 'NIKE-JORDAN-001'),
        quantity: 40,
        unitPrice: 4000000,
      },
      {
        product: products.find((p) => p.sku === 'NIKE-PEGASUS-001'),
        quantity: 70,
        unitPrice: 2400000,
      },
    ];
    const tx5Total = tx5Items.reduce(
      (sum, item) => sum + item.quantity * item.unitPrice,
      0,
    );
    transactions.push({
      warehouse: warehouses[2],
      supplier: suppliers[0], // Nike
      createdBy: manager,
      totalAmount: tx5Total,
      notes: 'Nhập hàng Nike cao cấp',
      items: tx5Items,
    });

    // Save all transactions with items
    for (const txData of transactions) {
      if (!txData.createdBy) {
        this.logger.warn('Skipping transaction without createdBy user');
        continue;
      }

      const transaction = this.inboundTransactionRepository.create({
        warehouseId: txData.warehouse.id,
        supplierId: txData.supplier.id,
        createdById: txData.createdBy.id,
        totalAmount: txData.totalAmount,
        notes: txData.notes,
      });

      const savedTransaction =
        await this.inboundTransactionRepository.save(transaction);

      // Create items for this transaction
      const items = txData.items
        .filter((itemData) => itemData.product !== undefined)
        .map((itemData) =>
          this.inboundItemRepository.create({
            inboundId: savedTransaction.id,
            productId: itemData.product!.id,
            quantity: itemData.quantity,
            unitPrice: itemData.unitPrice,
            totalPrice: itemData.quantity * itemData.unitPrice,
          }),
        );

      await this.inboundItemRepository.save(items);
    }

    this.logger.log(`✓ Created ${transactions.length} inbound transactions`);
  }

  private async seedOutboundTransactions(
    warehouses: Warehouse[],
    products: Product[],
    users: User[],
  ) {
    this.logger.log('📤 Seeding outbound transactions...');

    const staff = users.find((u) => u.role === UserRole.WAREHOUSE_STAFF);

    const transactions: Array<{
      warehouse: Warehouse;
      createdBy: User | undefined;
      totalAmount: number;
      destinationType: DestinationType;
      destinationId: string;
      notes: string;
      items: Array<{
        product: Product | undefined;
        quantity: number;
        unitPrice: number;
      }>;
    }> = [];

    // Transaction 1: Sale from HN warehouse
    const tx1Items = [
      {
        product: products.find((p) => p.sku === 'NIKE-AIR-001'),
        quantity: 20,
        unitPrice: 2500000,
      },
      {
        product: products.find((p) => p.sku === 'NIKE-RUN-001'),
        quantity: 15,
        unitPrice: 1800000,
      },
    ];
    const tx1Total = tx1Items.reduce(
      (sum, item) => sum + item.quantity * item.unitPrice,
      0,
    );
    transactions.push({
      warehouse: warehouses[0],
      createdBy: staff,
      totalAmount: tx1Total,
      destinationType: DestinationType.SALE,
      destinationId: 'CUSTOMER-001',
      notes: 'Bán sỉ cho cửa hàng ABC',
      items: tx1Items,
    });

    // Transaction 2: Sale from HCM warehouse
    const tx2Items = [
      {
        product: products.find((p) => p.sku === 'ADI-UB-001'),
        quantity: 10,
        unitPrice: 3200000,
      },
      {
        product: products.find((p) => p.sku === 'ADI-STAN-001'),
        quantity: 25,
        unitPrice: 2200000,
      },
    ];
    const tx2Total = tx2Items.reduce(
      (sum, item) => sum + item.quantity * item.unitPrice,
      0,
    );
    transactions.push({
      warehouse: warehouses[2],
      createdBy: staff,
      totalAmount: tx2Total,
      destinationType: DestinationType.SALE,
      destinationId: 'CUSTOMER-002',
      notes: 'Bán lẻ online',
      items: tx2Items,
    });

    // Transaction 3: Sale from DN warehouse
    const tx3Items = [
      {
        product: products.find((p) => p.sku === 'BITIS-HUN-001'),
        quantity: 30,
        unitPrice: 850000,
      },
    ];
    const tx3Total = tx3Items.reduce(
      (sum, item) => sum + item.quantity * item.unitPrice,
      0,
    );
    transactions.push({
      warehouse: warehouses[1],
      createdBy: staff,
      totalAmount: tx3Total,
      destinationType: DestinationType.SALE,
      destinationId: 'CUSTOMER-003',
      notes: "Bán sỉ Biti's Hunter",
      items: tx3Items,
    });

    // Transaction 4: Transfer from HN to HCM
    const tx4Items = [
      {
        product: products.find((p) => p.sku === 'ANA-VIN-001'),
        quantity: 50,
        unitPrice: 650000,
      },
    ];
    const tx4Total = tx4Items.reduce(
      (sum, item) => sum + item.quantity * item.unitPrice,
      0,
    );
    transactions.push({
      warehouse: warehouses[0],
      createdBy: staff,
      totalAmount: tx4Total,
      destinationType: DestinationType.TRANSFER,
      destinationId: warehouses[2].id,
      notes: 'Chuyển kho từ HN sang HCM',
      items: tx4Items,
    });

    // Save all transactions with items
    for (const txData of transactions) {
      if (!txData.createdBy) {
        this.logger.warn('Skipping transaction without createdBy user');
        continue;
      }

      const transaction = this.outboundTransactionRepository.create({
        warehouseId: txData.warehouse.id,
        createdById: txData.createdBy.id,
        totalAmount: txData.totalAmount,
        destinationType: txData.destinationType,
        destinationId: txData.destinationId,
        notes: txData.notes,
      });

      const savedTransaction =
        await this.outboundTransactionRepository.save(transaction);

      // Create items for this transaction
      const items = txData.items
        .filter((itemData) => itemData.product !== undefined)
        .map((itemData) =>
          this.outboundItemRepository.create({
            outboundId: savedTransaction.id,
            productId: itemData.product!.id,
            quantity: itemData.quantity,
            unitPrice: itemData.unitPrice,
            totalPrice: itemData.quantity * itemData.unitPrice,
          }),
        );

      await this.outboundItemRepository.save(items);
    }

    this.logger.log(`✓ Created ${transactions.length} outbound transactions`);
  }
}
